import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';

import { useAutosave } from './use-autosave';

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

const setup = (save: (value: string) => Promise<void>, extra = {}) =>
  renderHook(({ value, saved }) => useAutosave({ value, saved, save, delay: 3000, ...extra }), {
    initialProps: { value: 'a', saved: 'a' },
  });

test('nothing is sent while the value equals what was saved', () => {
  const save = vi.fn(() => Promise.resolve());
  const { result } = setup(save);
  act(() => {
    vi.advanceTimersByTime(10_000);
  });
  expect(save).not.toHaveBeenCalled();
  expect(result.current.status).toBe('saved');
});

test('a change is sent after the delay, and a newer change restarts the timer', async () => {
  const save = vi.fn(() => Promise.resolve());
  const { result, rerender } = setup(save);
  rerender({ value: 'ab', saved: 'a' });
  expect(result.current.status).toBe('dirty');
  act(() => {
    vi.advanceTimersByTime(2000);
  });
  rerender({ value: 'abc', saved: 'a' });
  act(() => {
    vi.advanceTimersByTime(2000);
  });
  expect(save).not.toHaveBeenCalled();
  await act(async () => {
    await vi.advanceTimersByTimeAsync(1000);
  });
  expect(save).toHaveBeenCalledExactlyOnceWith('abc');
});

test('text typed during a save waits for the next save instead of starting a second one', async () => {
  let finish = () => {};
  const save = vi.fn(
    () =>
      new Promise<void>((resolve) => {
        finish = resolve;
      }),
  );
  const { result, rerender } = setup(save);
  rerender({ value: 'ab', saved: 'a' });
  await act(async () => {
    await vi.advanceTimersByTimeAsync(3000);
  });
  expect(result.current.status).toBe('saving');
  rerender({ value: 'abc', saved: 'a' });
  act(() => {
    vi.advanceTimersByTime(10_000);
  });
  expect(save).toHaveBeenCalledTimes(1);
  await act(async () => {
    finish();
    await vi.advanceTimersByTimeAsync(0);
  });
  // The server now holds 'ab'; 'abc' is still unsaved and goes out after the delay.
  rerender({ value: 'abc', saved: 'ab' });
  await act(async () => {
    await vi.advanceTimersByTimeAsync(3000);
  });
  expect(save).toHaveBeenLastCalledWith('abc');
  expect(save).toHaveBeenCalledTimes(2);
});

test('a failed save reports the reason, shows failed, and is not repeated until the next change', async () => {
  const save = vi.fn(() => Promise.reject(new Error('offline')));
  const onError = vi.fn();
  const { result, rerender } = setup(save, { onError });
  rerender({ value: 'ab', saved: 'a' });
  await act(async () => {
    await vi.advanceTimersByTimeAsync(3000);
  });
  expect(onError).toHaveBeenCalledWith(new Error('offline'));
  expect(result.current.status).toBe('failed');
  act(() => {
    vi.advanceTimersByTime(20_000);
  });
  expect(save).toHaveBeenCalledTimes(1);
  rerender({ value: 'abc', saved: 'a' });
  await act(async () => {
    await vi.advanceTimersByTimeAsync(3000);
  });
  expect(save).toHaveBeenCalledTimes(2);
});

test('flush saves at once', async () => {
  const save = vi.fn(() => Promise.resolve());
  const { result, rerender } = setup(save);
  rerender({ value: 'ab', saved: 'a' });
  await act(async () => {
    await result.current.flush();
  });
  expect(save).toHaveBeenCalledExactlyOnceWith('ab');
});

test('closing with unsent changes hands them to onLeave, closing with none does not', () => {
  const onLeave = vi.fn();
  const save = vi.fn(() => Promise.resolve());
  const first = setup(save, { onLeave });
  first.unmount();
  expect(onLeave).not.toHaveBeenCalled();
  const second = setup(save, { onLeave });
  second.rerender({ value: 'ab', saved: 'a' });
  second.unmount();
  expect(onLeave).toHaveBeenCalledExactlyOnceWith('ab');
});

test('while paused neither the timer nor flush sends, and the timer starts again after it', async () => {
  const save = vi.fn(() => Promise.resolve());
  const { result, rerender } = renderHook(
    ({ paused }) => useAutosave({ value: 'ab', saved: 'a', save, delay: 3000, paused }),
    { initialProps: { paused: true } },
  );
  await act(async () => {
    await vi.advanceTimersByTimeAsync(10_000);
    await result.current.flush();
  });
  expect(save).not.toHaveBeenCalled();
  rerender({ paused: false });
  await act(async () => {
    await vi.advanceTimersByTimeAsync(3000);
  });
  expect(save).toHaveBeenCalledExactlyOnceWith('ab');
});

test('flushOrThrow rejects when the save fails or cannot run, and resolves when it worked (#430)', async () => {
  const save = vi.fn(() => Promise.reject(new Error('offline')));
  const onError = vi.fn();
  const { result, rerender } = setup(save, { onError });
  await act(() => result.current.flushOrThrow());
  expect(save).not.toHaveBeenCalled();
  rerender({ value: 'ab', saved: 'a' });
  await act(() => expect(result.current.flushOrThrow()).rejects.toThrow('offline'));
  expect(onError).toHaveBeenCalledTimes(1);
  expect(result.current.status).toBe('failed');
  save.mockImplementation((() => Promise.resolve()) as never);
  await act(() => result.current.flushOrThrow());
  expect(save).toHaveBeenCalledTimes(2);

  const paused = setup(save, { paused: true });
  paused.rerender({ value: 'ab', saved: 'a' });
  await act(() => expect(paused.result.current.flushOrThrow()).rejects.toThrow('not saved yet'));
});
