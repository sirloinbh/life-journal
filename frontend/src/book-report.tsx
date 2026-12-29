import { useQueryClient } from '@tanstack/react-query';
import { type FormEvent, useEffect, useId, useRef, useState } from 'react';
import { Link, Navigate, useParams } from 'react-router';

import {
  allReportsKey,
  type Report,
  reportKey,
  useAllReports,
  useReport,
} from './book-report-data';
import { LoadingRegion } from './components/load-state/load-state';
import { Button } from './components/ui/button';
import { ConfirmDialog } from './components/ui/confirm-dialog';
import { Input } from './components/ui/input';
import { Label } from './components/ui/label';
import { NativeSelect } from './components/ui/native-select';
import { Notice } from './components/ui/notice';
import { Spinner } from './components/ui/spinner';
import { Textarea } from './components/ui/textarea';
import { useUnsavedChanges } from './components/unsaved-changes/use-unsaved-changes';
import { readingItemsKey } from './item-pages';
import { RequestError } from './lib/api';
import { formatDate, serviceToday } from './lib/format';
import { NextIcon, PreviousIcon } from './lib/icons';
import { readDraft, removeDraft, writeDraft } from './lib/local-draft';
import { useApiMutation, useApiQuery } from './lib/query';
import { useNotice } from './lib/use-notice';
import { useSyncedDraft } from './lib/use-synced-draft';
import { LoadFailed } from './load-failed';
import { NewerVersion } from './newer-version';
import { ReportStreak } from './report-weeks';
import { useSettledError } from './settled-error';
import { isDate, shiftWeeks, weekStartOf } from './week-dates';

// #272: one book report per week (Sunday to Saturday). The server applies the rules: a book title up to
// 200 characters, plain text up to 20,000 characters, an optional reading item, and no week after the
// current one.

type ReadingItems = { items: { id: number; title: string }[] };

const MAX_TITLE_LENGTH = 200;
const MAX_LENGTH = 20_000;

function WeekNav({ week, thisWeek, path }: { week: string; thisWeek: string; path: string }) {
  const previous = shiftWeeks(week, -1);
  const next = week < thisWeek ? shiftWeeks(week, 1) : null;
  return (
    <nav aria-label="Week" className="flex flex-wrap items-center gap-2">
      {previous ? (
        <Button asChild variant="outline" size="sm">
          <Link to={`${path}/${previous}`}>
            <PreviousIcon aria-hidden="true" />
            Previous week
          </Link>
        </Button>
      ) : null}
      {next ? (
        <Button asChild variant="outline" size="sm">
          <Link to={`${path}/${next}`}>
            Next week
            <NextIcon aria-hidden="true" />
          </Link>
        </Button>
      ) : null}
      <Button asChild variant="ghost" size="sm">
        <Link to={`${path}/${thisWeek}`} aria-current={week === thisWeek ? 'date' : undefined}>
          This week
        </Link>
      </Button>
    </nav>
  );
}

type Draft = { title: string; text: string; item: number | null };
const draftOf = (report: Report | null): Draft => ({
  title: report?.bookTitle ?? '',
  text: report?.body ?? '',
  item: report?.itemId ?? null,
});
// The server trims both texts, so spaces around them are not a change.
const same = (a: Draft, b: Draft) =>
  a.title.trim() === b.title.trim() && a.text.trim() === b.text.trim() && a.item === b.item;

function Editor({ week, report }: { week: string; report: Report | null }) {
  const client = useQueryClient();
  const itemFieldId = useId();
  const titleId = useId();
  const textId = useId();
  // After a delete the Delete button is gone, so the dialog returns the focus to the text field.
  const field = useRef<HTMLTextAreaElement>(null);
  // Unsaved text is kept in this browser per week (#431), so another week, page, or tab never costs it.
  const storageKey = `report:${week}`;
  const [restored] = useState(() => readDraft<Draft>(storageKey));
  // The cache shows an old copy first and the refetched report later: the draft follows it (#432).
  const { draft, setDraft, base, newer, confirm, takeNewer, keepDraft } = useSyncedDraft<Draft>({
    incoming: draftOf(report),
    version: report?.updatedAt ?? null,
    equal: same,
    restored,
  });
  const { title, text, item } = draft;
  const change = (patch: Partial<Draft>) => setDraft((current) => ({ ...current, ...patch }));
  const { notice, status, error, clear } = useNotice();
  const reading = useApiQuery<ReadingItems>(
    readingItemsKey,
    '/api/items?category=reading&sort=title&order=asc&limit=500',
  );
  const readingItems = reading.data?.items ?? [];

  const save = useApiMutation<Report, { itemId: number | null; bookTitle: string; body: string }>(
    (input) => ({ path: `/api/book-reports/${week}`, method: 'PUT', body: input }),
    { invalidate: [allReportsKey] },
  );
  const remove = useApiMutation<void, void>(
    () => ({ path: `/api/book-reports/${week}`, method: 'DELETE' }),
    { invalidate: [allReportsKey] },
  );
  const changed = !same(draft, base.value);
  const [kept, setKept] = useState(true);
  useEffect(() => {
    if (changed) setKept(writeDraft(storageKey, { value: draft, base }));
    else removeDraft(storageKey);
  }, [storageKey, changed, draft, base]);
  // The browser asks before the tab closes; pages inside the app need no question, the text is there on the way back.
  useUnsavedChanges({ dirty: changed });

  // Picking a reading item fills the title; the title can still be edited after.
  const pick = (value: string) => {
    if (value === '') {
      change({ item: null });
      return;
    }
    const chosen = readingItems.find((candidate) => candidate.id === Number(value));
    if (!chosen) return;
    change({ item: chosen.id, title: chosen.title });
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (save.isPending || newer) return;
    clear();
    try {
      const result = await save.mutateAsync({ itemId: item, bookTitle: title, body: text });
      // The page may have been left meanwhile: then no effect removes the stored text that is saved now.
      const stored = readDraft<Draft>(storageKey);
      if (stored && same(stored.value, draft)) removeDraft(storageKey);
      // A read that started before this save would bring the old text back.
      await client.cancelQueries({ queryKey: reportKey(week) });
      // Only fields that still hold what was sent take the server's value: text typed during the save stays (#431).
      const saved = draftOf(result);
      setDraft((current) => ({
        title: current.title === title ? saved.title : current.title,
        text: current.text === text ? saved.text : current.text,
        item: current.item === item ? saved.item : current.item,
      }));
      confirm(saved, result.updatedAt);
      client.setQueryData(reportKey(week), result);
      status('Saved');
    } catch (cause) {
      error(cause);
    }
  };

  const deleteReport = async () => {
    clear();
    try {
      await remove.mutateAsync();
    } catch (cause) {
      // Already gone elsewhere: the screen then shows the same empty state.
      if (!(cause instanceof RequestError && cause.status === 404)) {
        error(cause);
        return;
      }
    }
    await client.cancelQueries({ queryKey: reportKey(week) });
    setDraft(draftOf(null));
    confirm(draftOf(null), null);
    client.setQueryData(reportKey(week), null);
    status('Deleted');
  };

  return (
    <form onSubmit={(event) => void submit(event)} className="flex flex-col gap-3">
      <NewerVersion
        open={newer !== null && !save.isPending}
        what="report"
        onTake={takeNewer}
        onKeep={keepDraft}
        returnFocusRef={field}
      />
      <div className="flex flex-col gap-1">
        <Label htmlFor={itemFieldId}>Reading item (optional)</Label>
        <NativeSelect
          id={itemFieldId}
          value={item ?? ''}
          disabled={reading.isPending}
          onChange={(event) => pick(event.target.value)}
        >
          <option value="">No item</option>
          {readingItems.map((candidate) => (
            <option key={candidate.id} value={candidate.id}>
              {candidate.title}
            </option>
          ))}
          {item !== null && !readingItems.some((candidate) => candidate.id === item) ? (
            <option value={item}>{title}</option>
          ) : null}
        </NativeSelect>
        {reading.isError ? (
          <p className="text-caption text-muted-foreground">
            The reading list could not be loaded. You can still type the title.
          </p>
        ) : null}
      </div>
      <div className="flex flex-col gap-1">
        <Label htmlFor={titleId}>Book title</Label>
        <Input
          id={titleId}
          value={title}
          maxLength={MAX_TITLE_LENGTH}
          onChange={(event) => change({ title: event.target.value })}
        />
      </div>
      <Label htmlFor={textId}>Report for the week of {formatDate(week)}</Label>
      <Textarea
        id={textId}
        ref={field}
        rows={14}
        limit={MAX_LENGTH}
        value={text}
        onChange={(event) => change({ text: event.target.value })}
        className="min-h-64"
      />
      <div className="flex flex-wrap items-center gap-2">
        <Button
          type="submit"
          disabled={save.isPending || newer !== null}
          aria-busy={save.isPending || undefined}
        >
          {save.isPending ? <Spinner size="sm" label="Saving" /> : null}
          Save
        </Button>
        {report ? (
          <ConfirmDialog
            title="Delete this report?"
            description={`This deletes the book report for the week of ${formatDate(week)}.`}
            onConfirm={deleteReport}
            returnFocusRef={field}
            trigger={
              <Button type="button" variant="outline">
                Delete
              </Button>
            }
          />
        ) : null}
        {changed && !newer ? (
          <ConfirmDialog
            title="Discard your changes?"
            description="This brings back the last saved report."
            confirmLabel="Discard"
            onConfirm={() => setDraft(base.value)}
            returnFocusRef={field}
            trigger={
              <Button type="button" variant="ghost">
                Discard changes
              </Button>
            }
          />
        ) : null}
        {changed ? (
          <span className="text-caption text-muted-foreground">
            {kept ? 'Unsaved changes, kept in this browser' : 'Unsaved changes'}
          </span>
        ) : null}
      </div>
      <Notice notice={notice} />
    </form>
  );
}

function Week({ week, thisWeek, path }: { week: string; thisWeek: string; path: string }) {
  const query = useReport(week);
  const all = useAllReports();
  const loadError = useSettledError(query);
  const reload = async () => {
    await query.refetch();
  };
  const saturday = weekPlusSix(week);
  return (
    <div className="flex flex-col gap-4">
      <p className="text-body-sm text-muted-foreground">
        Week of {formatDate(week)}
        {` to ${formatDate(saturday)}`}
      </p>
      <WeekNav week={week} thisWeek={thisWeek} path={path} />
      {all.data ? <ReportStreak reports={all.data.reports} today={serviceToday()} /> : null}
      {loadError ? <LoadFailed cause={loadError} reload={reload} /> : null}
      {query.data !== undefined ? (
        // A new editor for each week, so one week's unsaved text never shows on another.
        <Editor key={week} week={week} report={query.data} />
      ) : loadError ? null : (
        <LoadingRegion label="Loading the report" shape="card" />
      )}
    </div>
  );
}

// The Saturday that ends a week. A week is never after the current one, so the year stays real.
function weekPlusSix(week: string) {
  const day = new Date(`${week}T00:00:00Z`);
  day.setUTCDate(day.getUTCDate() + 6);
  return day.toISOString().slice(0, 10);
}

export function BookReport({ path }: { path: string }) {
  const { week } = useParams();
  const thisWeek = weekStartOf(serviceToday());
  // A missing, unreal, non-Sunday, or future week goes to this week: a report cannot be written ahead.
  if (!week || !isDate(week) || weekStartOf(week) !== week || week > thisWeek) {
    return <Navigate to={`${path}/${thisWeek}`} replace />;
  }
  return <Week week={week} thisWeek={thisWeek} path={path} />;
}
