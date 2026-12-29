import { type FormEvent, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router';

import { MAX_ITEM_TITLE_LENGTH } from '../../shared/contract';
import { useItemWrites } from './bucket-list/use-items';
import { Button } from './components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './components/ui/card';
import { Input } from './components/ui/input';
import { Label } from './components/ui/label';
import { NativeSelect } from './components/ui/native-select';
import { Notice } from './components/ui/notice';
import { toast } from './components/ui/sonner';
import { Spinner } from './components/ui/spinner';
import { categories } from './items';
import { readShare, type Share } from './lib/share-target';
import { useNotice } from './lib/use-notice';

// The phone share sheet (#1318, project-standards docs/share-target.md): what another app shared opens here as a new
// wish list item. Nothing is written until the person presses Save. Photos are not attached to items from here.

/** The first http(s) address in `text`, without the punctuation that ends a sentence or closes a bracket after it. */
function linkIn(text: string) {
  const found = /https?:\/\/[^\s<>"]+/i.exec(text)?.[0] ?? '';
  let link = found.replace(/[.,;:!?'’”]+$/, '');
  // A closing bracket belongs to the address only when it was opened in it, as in a Wikipedia link.
  while (link.endsWith(')') && link.split(')').length > link.split('(').length) {
    link = link.slice(0, -1).replace(/[.,;:!?'’”]+$/, '');
  }
  return URL.canParse(link) ? link : '';
}

/** Android sometimes puts the link inside the text and leaves the url empty (#433), so it is looked up there too. */
function titleAndLink({ title, text, url }: Share) {
  const inText = url ? '' : linkIn(text);
  const link = url || inText;
  // The title a share leaves out: its text without the address, or the address when there is nothing else.
  const rest = link
    ? text
        .replace(link, '')
        .replace(/\(\s*\)/, '')
        .replace(/\s+/g, ' ')
        .trim()
    : text;
  return { title: (title || rest || link).slice(0, MAX_ITEM_TITLE_LENGTH), link };
}

function ShareForm({ share, bucketListPath }: { share: Share; bucketListPath: string }) {
  const firstCategory = categories[0];
  if (firstCategory === undefined) throw new Error('The app has no categories');
  const navigate = useNavigate();
  const { save } = useItemWrites();
  const { notice, error, clear } = useNotice();
  const [shared] = useState(() => titleAndLink(share));
  const [title, setTitle] = useState(shared.title);
  const [link, setLink] = useState(shared.link);
  const [categoryKey, setCategoryKey] = useState(firstCategory.key);
  const category = categories.find(({ key }) => key === categoryKey) ?? firstCategory;
  const [subtype, setSubtype] = useState('');
  const [saving, setSaving] = useState(false);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (saving) return;
    if (!title.trim()) return error('Enter a title');
    if (category.subtypes.length > 0 && !subtype) return error('Choose a type');
    clear();
    setSaving(true);
    try {
      await save({
        id: null,
        fields: {
          category: category.key,
          subtype: category.subtypes.length > 0 ? subtype : null,
          title,
          status: 'wishlist',
          link,
        },
      });
      toast.success('Saved to your bucket list');
      void navigate(`${bucketListPath}/${category.key}`, { replace: true });
    } catch (cause) {
      error(cause);
      setSaving(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle asHeading="h2">Add the shared item</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={(event) => void submit(event)} noValidate className="flex flex-col gap-4">
          {share.skipped > 0 ? (
            <p className="text-body-sm text-muted-foreground">
              Photos are not added to items from here, and {share.skipped} shared file
              {share.skipped === 1 ? ' was' : 's were'} left out.
            </p>
          ) : null}
          {share.files.length > 0 ? (
            <p className="text-body-sm text-muted-foreground">
              Photos are not added to items from here. Add them on the item afterwards.
            </p>
          ) : null}
          <div className="flex flex-col gap-2">
            <Label htmlFor="share-title">Title</Label>
            <Input
              id="share-title"
              autoComplete="off"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="share-link">Link (optional)</Label>
            <Input
              id="share-link"
              autoComplete="off"
              inputMode="url"
              value={link}
              onChange={(event) => setLink(event.target.value)}
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="share-category">Category</Label>
            <NativeSelect
              id="share-category"
              value={categoryKey}
              onChange={(event) => {
                setCategoryKey(event.target.value);
                setSubtype('');
              }}
            >
              {categories.map(({ key, label }) => (
                <option key={key} value={key}>
                  {label}
                </option>
              ))}
            </NativeSelect>
          </div>
          {category.subtypes.length > 0 ? (
            <div className="flex flex-col gap-2">
              <Label htmlFor="share-subtype">Type</Label>
              <NativeSelect
                id="share-subtype"
                value={subtype}
                onChange={(event) => setSubtype(event.target.value)}
              >
                <option value="">Choose a type</option>
                {category.subtypes.map(({ value, label }) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </NativeSelect>
            </div>
          ) : null}
          <Notice notice={notice} />
          <div>
            <Button
              type="submit"
              aria-disabled={saving || undefined}
              aria-busy={saving || undefined}
              className="aria-disabled:cursor-not-allowed aria-disabled:opacity-50"
            >
              {saving ? 'Saving…' : 'Save'}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}

export function SharePage({ bucketListPath }: { bucketListPath: string }) {
  // undefined: reading. null: nothing usable was shared.
  const [share, setShare] = useState<Share | null | undefined>(undefined);
  const [readFailed, setReadFailed] = useState(false);
  // The entry is taken out of storage once, so a second effect run (Strict Mode) must not read it again.
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    readShare(window.location.search).then(setShare, () => {
      setReadFailed(true);
      setShare(null);
    });
  }, []);

  if (share === undefined) return <Spinner label="Reading what you shared" />;
  if (readFailed || share?.failed) {
    return (
      <Notice
        notice={{
          kind: 'error',
          text: 'The shared content could not be read. Try sharing it again.',
        }}
      />
    );
  }
  if (!share) {
    return (
      <Notice
        notice={{
          kind: 'status',
          text: 'Nothing was shared. Share a link or text from another app.',
        }}
      />
    );
  }
  return <ShareForm share={share} bucketListPath={bucketListPath} />;
}
