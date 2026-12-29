import { useInfiniteQuery, useQueryClient } from '@tanstack/react-query';
import { type FormEvent, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { Link, Navigate, useNavigate, useParams, useSearchParams } from 'react-router';

import { AutosaveIndicator } from './components/inline-edit/autosave-indicator';
import { LoadingRegion } from './components/load-state/load-state';
import { Markdown } from './components/markdown/markdown';
import { Badge } from './components/ui/badge';
import { Button } from './components/ui/button';
import { Combobox } from './components/ui/combobox';
import { EmptyState } from './components/ui/empty-state';
import { Input } from './components/ui/input';
import { Label } from './components/ui/label';
import { Notice } from './components/ui/notice';
import { SegmentedControl } from './components/ui/segmented-control';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from './components/ui/select';
import { toast } from './components/ui/sonner';
import { Spinner } from './components/ui/spinner';
import { Textarea } from './components/ui/textarea';
import { UnsavedChangesDialog } from './components/unsaved-changes/unsaved-changes-dialog';
import { useUnsavedChanges } from './components/unsaved-changes/use-unsaved-changes';
import { addName, MAX_ITEM_NAME_LENGTH } from './items';
import { RequestError, requestJson } from './lib/api';
import { deleteWithUndo, pendingKey, usePendingDeletes } from './lib/delete-with-undo';
import { formatDate } from './lib/format';
import { CloseIcon } from './lib/icons';
import { readDraft, removeDraft, writeDraft } from './lib/local-draft';
import { apiKey, useApiMutation, useApiQuery } from './lib/query';
import { useAutosave } from './lib/use-autosave';
import { useNotice } from './lib/use-notice';
import { useSyncedDraft } from './lib/use-synced-draft';
import { LoadFailed } from './load-failed';
import { applyFormat, type Format } from './markdown-format';
import { NewerVersion } from './newer-version';
import { useSettledError } from './settled-error';

// #239: essays. The list at /essays and the editor at /essays/<id>. The editor saves a draft by itself a few
// seconds after the last change, and when it is left.

type Status = 'draft' | 'done';
type Summary = {
  id: number;
  title: string;
  writtenDate: string;
  status: Status;
  tags: string[];
  wordCount: number;
};
type Essay = Omit<Summary, 'wordCount'> & { body: string; updatedAt: string };
type EssayPage = { essays: Summary[]; nextOffset: number | null; total: number };

const MAX_TITLE_LENGTH = 200;
const MAX_LENGTH = 50_000;
const PAGE_SIZE = 20;
/** Quiet time after the last change before a draft is saved. */
const AUTOSAVE_MS = 3000;
const ANY = 'any';

const essaysKey = apiKey('/api/essays');
const listKey = apiKey('/api/essays', 'pages');
const tagsKey = apiKey('/api/essays', 'tags');
const essayKey = (id: number) => apiKey('/api/essays', 'one', id);

const STATUS_LABELS: Record<Status, string> = { draft: 'Draft', done: 'Done' };

/** The words of a text, counted the way the server counts them for the list. */
const countWords = (text: string) => {
  const trimmed = text.trim();
  return trimmed ? trimmed.split(/\s+/).length : 0;
};

const wordsLabel = (count: number) => (count === 1 ? '1 word' : `${count} words`);

function useUsedTags() {
  return useApiQuery<{ tags: string[] }>(tagsKey, '/api/essays/tags', { staleTime: 0 });
}

function Filter({
  id,
  label,
  value,
  options,
  onChange,
}: {
  id: string;
  label: string;
  value: string;
  options: { value: string; label: string }[];
  onChange: (value: string) => void;
}) {
  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id}>{label}</Label>
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger id={id} className="w-full">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={ANY}>All</SelectItem>
          {options.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}

export function EssayList({ path }: { path: string }) {
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const search = params.get('q') ?? '';
  const tag = params.get('tag') ?? '';
  const status = params.get('status') ?? '';
  const [typed, setTyped] = useState(search);
  const used = useUsedTags();
  const { notice, error, clear } = useNotice();
  const query = new URLSearchParams();
  if (search) query.set('q', search);
  if (tag) query.set('tag', tag);
  if (status) query.set('status', status);
  const filter = query.toString();

  const list = useInfiniteQuery<EssayPage, RequestError>({
    queryKey: [...listKey, filter],
    queryFn: ({ pageParam, signal }) =>
      requestJson<EssayPage>(
        `/api/essays?${[filter, `limit=${PAGE_SIZE}`, `offset=${String(pageParam)}`].filter(Boolean).join('&')}`,
        { signal },
      ),
    initialPageParam: 0,
    getNextPageParam: (last) => last.nextOffset ?? undefined,
  });
  const loadError = useSettledError(list);
  const pendingDeletes = usePendingDeletes();
  const loaded = list.data?.pages.flatMap((page) => page.essays) ?? [];
  const essays = loaded.filter((essay) => !pendingDeletes.has(pendingKey('essay', essay.id)));
  const total = Math.max(0, (list.data?.pages[0]?.total ?? 0) - (loaded.length - essays.length));
  const create = useApiMutation<Essay, void>(() => ({ path: '/api/essays', body: {} }), {
    invalidate: [listKey, tagsKey],
  });

  const setFilter = (name: string, value: string) => {
    const next = new URLSearchParams(params);
    if (value) next.set(name, value);
    else next.delete(name);
    setParams(next, { replace: true });
  };
  const names = used.data?.tags ?? [];
  const tagOptions = (names.includes(tag) || !tag ? names : [...names, tag]).map((name) => ({
    value: name,
    label: name,
  }));

  const start = async () => {
    clear();
    try {
      const essay = await create.mutateAsync();
      await navigate(`${path}/${essay.id}`);
    } catch (cause) {
      error(cause);
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-end gap-3">
        <form
          role="search"
          className="flex min-w-48 flex-1 flex-col gap-2"
          onSubmit={(event: FormEvent) => {
            event.preventDefault();
            setFilter('q', typed.trim());
          }}
        >
          <Label htmlFor="essay-search">Search (title, text)</Label>
          <Input
            id="essay-search"
            type="search"
            value={typed}
            autoComplete="off"
            onChange={(event) => setTyped(event.target.value)}
            onBlur={() => setFilter('q', typed.trim())}
          />
        </form>
        <div className="w-44">
          <Filter
            id="essay-tag"
            label="Tag"
            value={tag || ANY}
            options={tagOptions}
            onChange={(value) => setFilter('tag', value === ANY ? '' : value)}
          />
        </div>
        <div className="w-44">
          <Filter
            id="essay-status"
            label="Status"
            value={status || ANY}
            options={Object.entries(STATUS_LABELS).map(([value, label]) => ({ value, label }))}
            onChange={(value) => setFilter('status', value === ANY ? '' : value)}
          />
        </div>
        <Button
          type="button"
          disabled={create.isPending}
          aria-busy={create.isPending || undefined}
          onClick={() => void start()}
        >
          {create.isPending ? <Spinner size="sm" label="Creating" /> : null}
          New essay
        </Button>
      </div>
      <Notice notice={notice} />
      {loadError ? (
        <LoadFailed
          cause={loadError}
          reload={async () => {
            await list.refetch();
          }}
        />
      ) : null}
      {list.data ? (
        essays.length === 0 ? (
          <EmptyState
            headingLevel="h3"
            title={filter ? 'No essays match the filters' : 'No essays yet'}
            description={
              filter
                ? 'Try other words or clear the filters.'
                : 'Write down a thought; it saves itself as a draft.'
            }
            action={
              filter ? (
                <Button type="button" variant="outline" onClick={() => setParams({})}>
                  Clear filters
                </Button>
              ) : (
                <Button type="button" onClick={() => void start()} disabled={create.isPending}>
                  Write your first essay
                </Button>
              )
            }
          />
        ) : (
          <>
            <p className="text-caption text-muted-foreground">
              {total === 1 ? '1 essay' : `${total} essays`}
            </p>
            <ul aria-label="Essays" className="flex flex-col gap-2">
              {essays.map((essay) => (
                <li key={essay.id}>
                  <Link
                    to={`${path}/${essay.id}`}
                    className="flex flex-col gap-1 rounded-md border px-3 py-2 hover:bg-accent"
                  >
                    <span className="text-body-sm font-medium wrap-anywhere">{essay.title}</span>
                    <span className="flex flex-wrap items-center gap-2 text-caption text-muted-foreground">
                      {formatDate(essay.writtenDate)} · {wordsLabel(essay.wordCount)}
                      <Badge variant={essay.status === 'done' ? 'success' : 'outline'}>
                        {STATUS_LABELS[essay.status]}
                      </Badge>
                      {essay.tags.map((name) => (
                        <Badge key={name} variant="secondary">
                          {name}
                        </Badge>
                      ))}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </>
        )
      ) : loadError ? null : (
        <LoadingRegion label="Loading the essays" />
      )}
      {list.hasNextPage ? (
        <Button
          variant="outline"
          className="self-start"
          disabled={list.isFetchingNextPage}
          onClick={() => void list.fetchNextPage()}
        >
          {list.isFetchingNextPage ? <Spinner size="sm" label="Loading" /> : null}
          Load more
        </Button>
      ) : null}
    </div>
  );
}

/** The tags of the essay: the ones already used are offered, and a new one can be typed and added. */
function TagsField({ names, onChange }: { names: string[]; onChange: (names: string[]) => void }) {
  const id = useId();
  const used = useUsedTags();
  const [draft, setDraft] = useState('');
  const field = useRef<HTMLInputElement>(null);
  const add = () => {
    onChange(addName(names, draft));
    setDraft('');
  };
  const offered = (used.data?.tags ?? []).filter(
    (value) => addName(names, value).length > names.length,
  );
  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id}>Tags</Label>
      {names.length > 0 ? (
        <ul aria-label="Added tags" className="flex flex-wrap gap-2">
          {names.map((value) => (
            <li key={value}>
              <Badge variant="secondary" className="gap-1 py-0 pr-0 text-body-sm">
                <span className="max-w-60 truncate">{value}</span>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="size-7 pointer-coarse:size-9"
                  aria-label={`Remove tag ${value}`}
                  onClick={() => {
                    onChange(names.filter((other) => other !== value));
                    field.current?.focus();
                  }}
                >
                  <CloseIcon aria-hidden="true" />
                </Button>
              </Badge>
            </li>
          ))}
        </ul>
      ) : null}
      <div className="flex items-start gap-2">
        <div className="min-w-0 flex-1">
          <Combobox
            ref={field}
            id={id}
            value={draft}
            onValueChange={setDraft}
            onKeyDown={(event) => {
              if (event.nativeEvent.isComposing) return;
              const picking = event.currentTarget.hasAttribute('aria-activedescendant');
              if ((event.key === 'Enter' && draft.trim() !== '' && !picking) || event.key === ',') {
                event.preventDefault();
                add();
              }
            }}
            options={offered}
            listLabel="Earlier tags"
            maxLength={MAX_ITEM_NAME_LENGTH}
          />
        </div>
        <Button type="button" variant="outline" aria-label="Add tag" onClick={add}>
          Add
        </Button>
      </div>
    </div>
  );
}

type Draft = { title: string; body: string; writtenDate: string; status: Status; tags: string[] };
const draftOf = (essay: Essay): Draft => ({
  title: essay.title,
  body: essay.body,
  writtenDate: essay.writtenDate,
  status: essay.status,
  tags: essay.tags,
});
// The server trims the title, so spaces around it are not a change.
const comparable = (draft: Draft) => JSON.stringify({ ...draft, title: draft.title.trim() });
const same = (a: Draft, b: Draft) => comparable(a) === comparable(b);

function Editor({ essay, path }: { essay: Essay; path: string }) {
  const client = useQueryClient();
  const navigate = useNavigate();
  const ids = { title: useId(), date: useId(), text: useId() };
  const field = useRef<HTMLTextAreaElement>(null);
  const storageKey = `essay:${essay.id}`;
  const [restored] = useState(() => readDraft<Draft>(storageKey));
  // The cache shows an old copy first and the refetched essay later: the draft follows it (#432).
  const { draft, setDraft, base, newer, confirm, takeNewer, keepDraft } = useSyncedDraft<Draft>({
    incoming: draftOf(essay),
    version: essay.updatedAt,
    equal: same,
    restored,
  });
  // Set when the person chose to leave after a failed save: the unsent text is dropped on purpose.
  const discarded = useRef(false);
  // Text the server has not confirmed is kept in this browser too, so a failed save or a closed tab never costs it (#430).
  const unsent = !same(draft, base.value);
  useEffect(() => {
    if (unsent) writeDraft(storageKey, { value: draft, base });
    else removeDraft(storageKey);
  }, [storageKey, unsent, draft, base]);
  const [mode, setMode] = useState<'write' | 'preview'>('write');
  const [savedAt, setSavedAt] = useState<Date | null>(null);
  // The selection to restore after a formatting button changed the text (the textarea re-renders with the new value).
  const selection = useRef<{ start: number; end: number } | null>(null);
  const { notice, error, clear } = useNotice();
  const save = useApiMutation<Essay, Draft>(
    (input) => ({
      path: `/api/essays/${essay.id}`,
      method: 'PATCH',
      body: { ...input, title: input.title.trim() },
    }),
    { invalidate: [listKey, tagsKey] },
  );
  const remove = useApiMutation<void, void>(
    () => ({ path: `/api/essays/${essay.id}`, method: 'DELETE' }),
    { invalidate: [listKey, tagsKey] },
  );

  // Sends the draft; only what was sent counts as saved: text typed while the request ran stays unsaved.
  const persist = async (input: Draft) => {
    const result = await save.mutateAsync(input);
    // A read that started before this save would bring the old text back.
    await client.cancelQueries({ queryKey: essayKey(essay.id) });
    client.setQueryData(essayKey(essay.id), result);
    confirm({ ...input, title: result.title }, result.updatedAt);
    setSavedAt(new Date());
    setDraft((current) =>
      current.title.trim() === input.title.trim() ? { ...current, title: result.title } : current,
    );
  };

  // The autosave (#329): a few seconds after the last change, never while another save runs.
  const { status, dirty, flush, flushOrThrow } = useAutosave({
    value: draft,
    saved: base.value,
    equal: same,
    save: persist,
    onError: error,
    delay: AUTOSAVE_MS,
    paused: newer !== null,
    // Leaving the page keeps what was typed: the unsaved draft goes out when the editor closes.
    onLeave: (last) => {
      // With two versions waiting for a choice, sending one would overwrite the other silently.
      if (discarded.current || newer) return;
      // Until the server confirms it, the text is only in this browser's draft, which a reopened editor starts from.
      requestJson<Essay>(`/api/essays/${essay.id}`, {
        method: 'PATCH',
        body: { ...last, title: last.title.trim() },
      }).then(
        async (result) => {
          const stored = readDraft<Draft>(storageKey);
          if (stored && same(stored.value, last)) removeDraft(storageKey);
          await client.cancelQueries({ queryKey: essayKey(essay.id) });
          // The essay may have been opened and saved again meanwhile: this older answer must not replace that one.
          client.setQueryData<Essay>(essayKey(essay.id), (current) =>
            current && current.updatedAt !== essay.updatedAt ? current : result,
          );
          return client.invalidateQueries({ queryKey: essaysKey });
        },
        (cause: unknown) => {
          const reason = cause instanceof Error ? cause.message : 'The save failed';
          toast.error(
            readDraft(storageKey)
              ? `"${last.title.trim() || 'Untitled'}" was not saved: ${reason}. Your text is kept in this browser; open the essay to save it.`
              : `"${last.title.trim() || 'Untitled'}" was not saved: ${reason}`,
          );
        },
      );
    },
  });

  const change = (patch: Partial<Draft>) => {
    clear();
    setDraft((current) => ({ ...current, ...patch }));
  };

  // The essay leaves the list at once and is deleted when the Undo toast ends. The unsent draft still goes out when the
  // editor closes, so an Undo brings back the latest text.
  const deleteEssay = () => {
    clear();
    deleteWithUndo({
      key: pendingKey('essay', essay.id),
      message: `Deleted "${draft.title.trim() || 'Untitled'}"`,
      run: () => remove.mutateAsync(),
      onError: (cause) =>
        toast.error(cause instanceof Error ? cause.message : 'The essay could not be deleted'),
    });
    void navigate(path);
  };

  // A failed save keeps the text and the editor: leaving asks first instead of dropping it silently (#336).
  const failed = status === 'failed';
  // The browser's own prompt covers all unsent text: a closing tab cannot wait for the autosave (#430).
  const { guard, dialogProps } = useUnsavedChanges({ dirty, onSave: flushOrThrow });
  const format = (kind: Format) => {
    const area = field.current;
    if (!area) return;
    const edit = applyFormat(kind, draft.body, area.selectionStart, area.selectionEnd);
    selection.current = { start: edit.start, end: edit.end };
    change({ body: edit.text });
  };
  useLayoutEffect(() => {
    const area = field.current;
    const range = selection.current;
    if (!area || !range) return;
    selection.current = null;
    area.focus();
    area.setSelectionRange(range.start, range.end);
  }, [draft.body]);

  const words = countWords(draft.body);
  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        void flush();
      }}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <AutosaveIndicator
          status={
            status === 'saving'
              ? 'saving'
              : status === 'failed'
                ? 'error'
                : status === 'saved' && savedAt
                  ? 'saved'
                  : 'idle'
          }
          onRetry={() => void flush()}
        />
        <span className="text-caption text-muted-foreground">
          {status === 'dirty'
            ? 'Unsaved changes, saved automatically'
            : savedAt
              ? `Last saved at ${savedAt.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Seoul' })}`
              : 'No changes yet'}
        </span>
      </div>
      <NewerVersion
        open={newer !== null && status !== 'saving'}
        what="essay"
        onTake={takeNewer}
        onKeep={keepDraft}
        returnFocusRef={field}
      />
      <div className="flex flex-col gap-2">
        <Label htmlFor={ids.title}>Title</Label>
        <Input
          id={ids.title}
          value={draft.title}
          maxLength={MAX_TITLE_LENGTH}
          autoComplete="off"
          onChange={(event) => change({ title: event.target.value })}
        />
      </div>
      <div className="flex flex-wrap items-end gap-4">
        <div className="flex flex-col gap-2">
          <Label htmlFor={ids.date}>Written date</Label>
          <Input
            id={ids.date}
            type="date"
            className="w-auto"
            value={draft.writtenDate}
            onChange={(event) => {
              if (event.target.value) change({ writtenDate: event.target.value });
            }}
          />
        </div>
        <SegmentedControl<Status>
          label="Status"
          value={draft.status}
          options={[
            { value: 'draft', label: 'Draft' },
            { value: 'done', label: 'Done' },
          ]}
          onValueChange={(value) => change({ status: value })}
        />
      </div>
      <TagsField names={draft.tags} onChange={(tags) => change({ tags })} />
      <div className="flex flex-col gap-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Label htmlFor={ids.text}>Text (Markdown)</Label>
          <SegmentedControl<'write' | 'preview'>
            label="View"
            value={mode}
            options={[
              { value: 'write', label: 'Write' },
              { value: 'preview', label: 'Preview' },
            ]}
            onValueChange={setMode}
          />
        </div>
        {mode === 'write' ? (
          <div role="toolbar" aria-label="Formatting" className="flex flex-wrap gap-2">
            {(
              [
                ['heading', 'Heading'],
                ['bold', 'Bold'],
                ['list', 'List'],
                ['link', 'Link'],
              ] as const
            ).map(([kind, label]) => (
              <Button
                key={kind}
                type="button"
                variant="outline"
                size="sm"
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => format(kind)}
              >
                {label}
              </Button>
            ))}
          </div>
        ) : null}
        {mode === 'write' ? (
          <Textarea
            id={ids.text}
            ref={field}
            rows={16}
            limit={MAX_LENGTH}
            value={draft.body}
            onChange={(event) => change({ body: event.target.value })}
            className="min-h-64"
          />
        ) : (
          <div aria-label="Preview" role="region" className="min-h-64 rounded-md border p-3">
            {draft.body.trim() ? (
              <Markdown>{draft.body}</Markdown>
            ) : (
              <p className="text-body-sm text-muted-foreground">Nothing to preview yet.</p>
            )}
          </div>
        )}
        <p className="text-caption text-muted-foreground">{wordsLabel(words)}</p>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Button
          type="submit"
          disabled={!dirty || save.isPending || newer !== null}
          aria-busy={save.isPending || undefined}
        >
          {save.isPending ? <Spinner size="sm" label="Saving" /> : null}
          Save now
        </Button>
        <Button type="button" variant="outline" onClick={deleteEssay}>
          Delete
        </Button>
        <Button asChild variant="ghost">
          <Link
            to={path}
            onClick={(event) => {
              if (!failed) return;
              event.preventDefault();
              guard(() => void navigate(path));
            }}
          >
            All essays
          </Link>
        </Button>
      </div>
      <Notice notice={notice} />
      <UnsavedChangesDialog
        {...dialogProps}
        onDiscard={() => {
          discarded.current = true;
          removeDraft(storageKey);
          dialogProps.onDiscard();
        }}
        title="This essay could not be saved. Leave anyway?"
        discardLabel="Leave without saving"
        saveLabel="Try saving again"
      />
    </form>
  );
}

export function EssayEditor({ path }: { path: string }) {
  const { id } = useParams();
  const essayId = Number(id);
  const valid = Number.isInteger(essayId) && essayId > 0 && String(essayId) === id;
  const query = useApiQuery<Essay>(essayKey(essayId), `/api/essays/${essayId}`, {
    enabled: valid,
  });
  const loadError = useSettledError(query);
  if (!valid) return <Navigate to={path} replace />;
  if (loadError instanceof RequestError && loadError.status === 404) {
    return (
      <p className="text-body-sm text-muted-foreground">
        This essay does not exist.{' '}
        <Link to={path} className="underline underline-offset-4">
          Back to all essays
        </Link>
      </p>
    );
  }
  return (
    <div className="flex flex-col gap-4">
      {loadError ? (
        <LoadFailed
          cause={loadError}
          reload={async () => {
            await query.refetch();
          }}
        />
      ) : null}
      {query.data ? (
        // A new editor for each essay, so one essay's unsaved text never shows on another.
        <Editor key={query.data.id} essay={query.data} path={path} />
      ) : loadError ? null : (
        <LoadingRegion label="Loading the essay" shape="card" />
      )}
    </div>
  );
}
