import { QueryClientProvider } from '@tanstack/react-query';
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, expect, test, vi } from 'vitest';

import { ItemPhotos } from './item-photos';
import { MAX_PHOTO_BYTES, MAX_PHOTOS_PER_ITEM } from './item-photos-data';
import type { Item } from './items';
import { createQueryClient } from './lib/query';
import { gate, json } from './test/app';

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

const item = { id: 5, title: '샤또 마고' } as Item;

type Photo = { id: number; contentType: string; sizeBytes: number };

function fakeApi(initial: Photo[], enabled = true) {
  let photos = [...initial];
  const calls: { path: string; method: string; type?: string | undefined }[] = [];
  vi.stubGlobal(
    'fetch',
    vi.fn((path: string, init: { method?: string; headers?: Record<string, string> } = {}) => {
      const method = init.method ?? 'GET';
      calls.push({ path, method, type: init.headers?.['content-type'] });
      if (path === '/api/items/5/photos' && method === 'GET') {
        return Promise.resolve(json({ photos, enabled }));
      }
      if (path === '/api/items/5/photos' && method === 'POST') {
        const photo = {
          id: photos.length + 10,
          contentType: 'image/jpeg',
          sizeBytes: 3,
        };
        photos = [...photos, photo];
        return Promise.resolve(json(photo, 201));
      }
      if (method === 'PUT') return Promise.resolve(new Response(null, { status: 204 }));
      if (method === 'DELETE') {
        photos = photos.filter(({ id }) => `/api/items/5/photos/${id}` !== path);
        return Promise.resolve(new Response(null, { status: 204 }));
      }
      return Promise.resolve(json({ error: 'Unexpected' }, 500));
    }),
  );
  return calls;
}

const show = () =>
  render(
    <QueryClientProvider
      client={createQueryClient({ defaultOptions: { queries: { retry: false } } })}
    >
      <ItemPhotos item={item} />
    </QueryClientProvider>,
  );

const file = (name: string, type: string, size = 3) =>
  new File([new Uint8Array(size)], name, { type });

const pick = (chosen: File) =>
  fireEvent.change(screen.getByLabelText(/Add a photo/), { target: { files: [chosen] } });

test('the photos of an item are shown as thumbnails and one opens large', async () => {
  fakeApi([
    { id: 1, contentType: 'image/jpeg', sizeBytes: 10 },
    { id: 2, contentType: 'image/png', sizeBytes: 20 },
  ]);
  show();
  const list = await screen.findByRole('list', { name: 'Photos of 샤또 마고' });
  const images = within(list).getAllByRole('img');
  expect(images.map((image) => image.getAttribute('src'))).toEqual([
    '/api/items/5/photos/1?size=thumb',
    '/api/items/5/photos/2?size=thumb',
  ]);
  fireEvent.click(screen.getByRole('button', { name: 'View photo 2 large' }));
  expect(screen.getByRole('img', { name: '샤또 마고, large' })).toHaveAttribute(
    'src',
    '/api/items/5/photos/2',
  );
  fireEvent.click(screen.getByRole('button', { name: 'Close' }));
  expect(screen.queryByRole('img', { name: '샤또 마고, large' })).toBeNull();
});

test('an item without photos says so', async () => {
  fakeApi([]);
  show();
  expect(await screen.findByText('No photos yet')).toBeInTheDocument();
});

test('a chosen photo is sent as the raw file with its type and then listed', async () => {
  const calls = fakeApi([]);
  show();
  await screen.findByText('No photos yet');
  pick(file('wine.jpg', 'image/jpeg'));
  await waitFor(() => expect(screen.getByText('Added the photo')).toBeInTheDocument());
  expect(calls.find(({ method }) => method === 'POST')).toEqual({
    path: '/api/items/5/photos',
    method: 'POST',
    type: 'image/jpeg',
  });
  expect(await screen.findByRole('img', { name: '샤또 마고, 1 of 1' })).toBeInTheDocument();
});

// #437: jsdom has no canvas, so the parts the browser gives are faked: a 3000x2000 picture and a JPEG of 9 bytes.
function fakeCanvas(picture: () => Promise<unknown>) {
  const drawn: number[][] = [];
  vi.stubGlobal('createImageBitmap', vi.fn(picture));
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue({
    fillRect: vi.fn(),
    drawImage: (_picture: unknown, ...box: number[]) => drawn.push(box),
  } as unknown as null);
  vi.spyOn(HTMLCanvasElement.prototype, 'toBlob').mockImplementation((done) =>
    done(new Blob(['thumbnail'], { type: 'image/jpeg' })),
  );
  return drawn;
}
const writes = (calls: { path: string; method: string }[]) =>
  calls.map(({ path, method }) => `${method} ${path}`).filter((call) => !call.startsWith('GET'));

test('a large photo is sent with a small copy before the list is asked again (#437)', async () => {
  const drawn = fakeCanvas(() =>
    Promise.resolve({ width: 3000, height: 2000, close: () => undefined }),
  );
  const calls = fakeApi([]);
  show();
  await screen.findByText('No photos yet');
  pick(file('trip.jpg', 'image/jpeg', 300_000));
  expect(await screen.findByRole('img', { name: '샤또 마고, 1 of 1' })).toBeInTheDocument();
  expect(drawn).toEqual([[0, 0, 720, 480]]);
  expect(calls.map(({ path, method }) => `${method} ${path}`)).toEqual([
    'GET /api/items/5/photos',
    'POST /api/items/5/photos',
    'PUT /api/items/5/photos/10/thumbnail',
    'GET /api/items/5/photos',
  ]);
});

test('a photo is added without a small copy when the browser cannot make one or the server refuses it (#437)', async () => {
  fakeCanvas(() => Promise.reject(new Error('No picture')));
  const calls = fakeApi([]);
  show();
  await screen.findByText('No photos yet');
  pick(file('trip.jpg', 'image/jpeg', 300_000));
  expect(await screen.findByRole('img', { name: '샤또 마고, 1 of 1' })).toBeInTheDocument();
  expect(writes(calls)).toEqual(['POST /api/items/5/photos']);

  fakeCanvas(() => Promise.resolve({ width: 100, height: 100, close: () => undefined }));
  const real = globalThis.fetch;
  vi.stubGlobal(
    'fetch',
    vi.fn((path: string, init: RequestInit = {}) =>
      init.method === 'PUT' ? Promise.reject(new TypeError('offline')) : real(path, init),
    ),
  );
  pick(file('next.jpg', 'image/jpeg', 300_000));
  expect(await screen.findByRole('img', { name: '샤또 마고, 2 of 2' })).toBeInTheDocument();
  expect(screen.queryByText(/Failed/)).toBeNull();
});

test('a file of another type or over 5 MB is refused before any upload', async () => {
  const calls = fakeApi([]);
  show();
  await screen.findByText('No photos yet');
  pick(file('doc.pdf', 'application/pdf'));
  expect(await screen.findByText(/doc.pdf: This type of file is not accepted/)).toBeInTheDocument();
  pick(file('big.jpg', 'image/jpeg', MAX_PHOTO_BYTES + 1));
  expect(await screen.findByText(/big.jpg: Larger than 5 MB/)).toBeInTheDocument();
  expect(calls.some(({ method }) => method === 'POST')).toBe(false);
});

test('the server refusing a photo shows its message', async () => {
  fakeApi([]);
  show();
  await screen.findByText('No photos yet');
  vi.stubGlobal(
    'fetch',
    vi.fn(() => Promise.resolve(json({ error: 'Photo storage is not set up' }, 503))),
  );
  pick(file('wine.jpg', 'image/jpeg'));
  expect(await screen.findByText(/Failed: Photo storage is not set up/)).toBeInTheDocument();
  // The failed file stays in the queue with a Retry (#335).
  expect(screen.getByRole('button', { name: 'Retry wine.jpg' })).toBeInTheDocument();
});

test('a failed upload is retried from the queue and then listed (#335)', async () => {
  fakeApi([]);
  show();
  await screen.findByText('No photos yet');
  const real = globalThis.fetch;
  vi.stubGlobal(
    'fetch',
    vi.fn(() => Promise.resolve(json({ error: 'Busy' }, 503))),
  );
  pick(file('wine.jpg', 'image/jpeg'));
  await screen.findByText(/Failed: Busy/);
  vi.stubGlobal('fetch', real);
  fireEvent.click(screen.getByRole('button', { name: 'Retry wine.jpg' }));
  expect(await screen.findByRole('img', { name: '샤또 마고, 1 of 1' })).toBeInTheDocument();
  expect(screen.queryByRole('button', { name: 'Retry wine.jpg' })).toBeNull();
});

test('a photo is deleted after confirming', async () => {
  const calls = fakeApi([{ id: 1, contentType: 'image/jpeg', sizeBytes: 10 }]);
  show();
  fireEvent.click(await screen.findByRole('button', { name: 'Delete photo 1' }));
  fireEvent.click(await screen.findByRole('button', { name: 'Delete' }));
  await waitFor(() => expect(screen.getByText('Deleted the photo')).toBeInTheDocument());
  expect(
    calls.some(({ path, method }) => method === 'DELETE' && path === '/api/items/5/photos/1'),
  ).toBe(true);
  expect(await screen.findByText('No photos yet')).toBeInTheDocument();
});

test('with photo storage off the screen says so and offers no upload', async () => {
  fakeApi([], false);
  show();
  expect(await screen.findByText(/Photo storage is not set up yet/)).toBeInTheDocument();
  expect(screen.queryByLabelText(/Add a photo/)).toBeNull();
});

test('the upload is off once an item has ten photos', async () => {
  fakeApi(
    Array.from({ length: MAX_PHOTOS_PER_ITEM }, (_, index) => ({
      id: index + 1,
      contentType: 'image/jpeg',
      sizeBytes: 1,
    })),
  );
  show();
  expect(await screen.findByLabelText(/Add a photo/)).toBeDisabled();
  expect(screen.getByText('An item can have 10 photos at most.')).toBeInTheDocument();
});

// #427: the first upload waits for `answer`; the others are answered at once. `fail` refuses a file by its size.
async function duringAnUpload(fail?: number) {
  const calls = fakeApi([]);
  const answer = gate();
  const real = globalThis.fetch;
  const sent: number[] = [];
  let refuse = fail;
  vi.stubGlobal(
    'fetch',
    vi.fn(async (path: string, init: RequestInit = {}) => {
      if (init.method !== 'POST') return real(path, init);
      const size = (init.body as File).size;
      sent.push(size);
      if (size === refuse) {
        refuse = undefined;
        return json({ error: 'Busy' }, 503);
      }
      if (size === 1) await answer.promise;
      return real(path, init);
    }),
  );
  show();
  await screen.findByText('No photos yet');
  return { answer, sent, calls };
}
const queued = () => within(screen.getByRole('list', { name: 'Photo uploads' }));

test('a photo added while another uploads is uploaded after it (#427)', async () => {
  const { answer, sent } = await duringAnUpload();
  pick(file('first.jpg', 'image/jpeg', 1));
  await waitFor(() => expect(sent).toEqual([1]));
  pick(file('second.jpg', 'image/jpeg', 2));
  expect(queued().getByText('Waiting')).toBeInTheDocument();
  // Still one at a time.
  expect(sent).toEqual([1]);
  answer.open();
  expect(await screen.findByRole('img', { name: '샤또 마고, 2 of 2' })).toBeInTheDocument();
  expect(sent).toEqual([1, 2]);
  await waitFor(() => expect(screen.queryByRole('list', { name: 'Photo uploads' })).toBeNull());
});

test('a waiting photo removed during an upload is not uploaded (#427)', async () => {
  const { answer, sent } = await duringAnUpload();
  pick(file('first.jpg', 'image/jpeg', 1));
  pick(file('mistake.jpg', 'image/jpeg', 2));
  pick(file('third.jpg', 'image/jpeg', 3));
  fireEvent.click(screen.getByRole('button', { name: 'Remove mistake.jpg' }));
  answer.open();
  expect(await screen.findByRole('img', { name: '샤또 마고, 2 of 2' })).toBeInTheDocument();
  expect(sent).toEqual([1, 3]);
});

test('a retry pressed while another photo uploads runs after it (#427)', async () => {
  const { answer, sent } = await duringAnUpload(2);
  pick(file('failed.jpg', 'image/jpeg', 2));
  await screen.findByText(/Failed: Busy/);
  pick(file('first.jpg', 'image/jpeg', 1));
  await waitFor(() => expect(sent).toEqual([2, 1]));
  fireEvent.click(screen.getByRole('button', { name: 'Retry failed.jpg' }));
  expect(queued().getByText('Waiting')).toBeInTheDocument();
  answer.open();
  expect(await screen.findByRole('img', { name: '샤또 마고, 2 of 2' })).toBeInTheDocument();
  expect(sent).toEqual([2, 1, 2]);
});

const jpeg = (id: number) => ({ id, contentType: 'image/jpeg', sizeBytes: 10 });
const deletePhoto = async (number: number) => {
  fireEvent.click(await screen.findByRole('button', { name: `Delete photo ${number}` }));
  fireEvent.click(await screen.findByRole('button', { name: 'Delete' }));
};

test('closing the large photo returns the focus to its thumbnail (#449)', async () => {
  fakeApi([jpeg(1), jpeg(2)]);
  show();
  const thumbnail = await screen.findByRole('button', { name: 'View photo 2 large' });
  fireEvent.click(thumbnail);
  fireEvent.click(await screen.findByRole('button', { name: 'Close' }));
  await waitFor(() => expect(thumbnail).toHaveFocus());
});

test('after a photo is deleted the focus is on the next one, the one before, or the add button (#449)', async () => {
  fakeApi([jpeg(1), jpeg(2), jpeg(3)]);
  show();
  await screen.findByRole('button', { name: 'View photo 3 large' });
  const [first, , third] = screen.getAllByRole('button', { name: /^View photo/ });
  await deletePhoto(2);
  await waitFor(() => expect(third).toHaveFocus());
  await waitFor(() =>
    expect(screen.getAllByRole('button', { name: /^View photo/ })).toHaveLength(2),
  );
  await deletePhoto(2);
  await waitFor(() => expect(first).toHaveFocus());
  await waitFor(() =>
    expect(screen.getAllByRole('button', { name: /^View photo/ })).toHaveLength(1),
  );
  await deletePhoto(1);
  await screen.findByText('No photos yet');
  await waitFor(() => expect(screen.getByLabelText(/Add a photo/)).toHaveFocus());
});

test('a failed photo delete shows beside its photo, returns the focus, and goes away on the next try (#487)', async () => {
  fakeApi([jpeg(1), jpeg(2)]);
  show();
  await screen.findByRole('button', { name: 'Delete photo 2' });
  const answer = fetch;
  vi.stubGlobal(
    'fetch',
    vi.fn(() => Promise.resolve(json({ error: 'A server error occurred' }, 500))),
  );
  await deletePhoto(2);
  const message = await screen.findByText('Not deleted: A server error occurred');
  expect(message).toHaveAttribute('role', 'alert');
  const button = screen.getByRole('button', { name: 'Delete photo 2' });
  expect(message.closest('li')).toBe(button.closest('li'));
  await waitFor(() => expect(button).toHaveFocus());
  vi.stubGlobal('fetch', answer);
  await deletePhoto(2);
  await screen.findByText('Deleted the photo');
  expect(screen.queryByText(/Not deleted/)).toBeNull();
});
