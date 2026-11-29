import { useQuery, useQueryClient } from '@tanstack/react-query';
import { type FormEvent, useId, useRef, useState } from 'react';
import { Link, Navigate, useParams } from 'react-router';

import { Button } from './components/ui/button';
import { ConfirmDialog } from './components/ui/confirm-dialog';
import { Input } from './components/ui/input';
import { Label } from './components/ui/label';
import { NativeSelect } from './components/ui/native-select';
import { Notice } from './components/ui/notice';
import { Spinner } from './components/ui/spinner';
import { Textarea } from './components/ui/textarea';
import { RequestError, requestJson } from './lib/api';
import { formatDate, serviceToday } from './lib/format';
import { NextIcon, PreviousIcon } from './lib/icons';
import { apiKey, useApiMutation, useApiQuery } from './lib/query';
import { useNotice } from './lib/use-notice';
import { LoadFailed } from './load-failed';
import { useSettledError } from './settled-error';
import { isDate, shiftWeeks, weekStartOf } from './week-dates';

// #272: one book report per week (Sunday to Saturday). The server applies the rules: a book title up to
// 200 characters, plain text up to 20,000 characters, an optional reading item, and no week after the
// current one.

type Report = {
  weekStart: string;
  itemId: number | null;
  bookTitle: string;
  body: string;
  createdAt: string;
  updatedAt: string;
};
type ReadingItems = { items: { id: number; title: string }[] };

const MAX_TITLE_LENGTH = 200;
const MAX_LENGTH = 20_000;

const reportKey = (week: string) => apiKey('/api/book-reports', 'report', week);

/** The report of a week, or null when that week has none (the server answers 404). */
function useReport(week: string) {
  return useQuery<Report | null, RequestError>({
    queryKey: reportKey(week),
    queryFn: async ({ signal }) => {
      try {
        return await requestJson<Report>(`/api/book-reports/${week}`, { signal });
      } catch (cause) {
        if (cause instanceof RequestError && cause.status === 404) return null;
        throw cause;
      }
    },
  });
}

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

function Editor({ week, report }: { week: string; report: Report | null }) {
  const client = useQueryClient();
  const itemFieldId = useId();
  const titleId = useId();
  const textId = useId();
  // After a delete the Delete button is gone, so the dialog returns the focus to the text field.
  const field = useRef<HTMLTextAreaElement>(null);
  const [title, setTitle] = useState(report?.bookTitle ?? '');
  const [text, setText] = useState(report?.body ?? '');
  const [item, setItem] = useState<number | null>(report?.itemId ?? null);
  const { notice, status, error, clear } = useNotice();
  const reading = useApiQuery<ReadingItems>(
    apiKey('/api/items', 'reading'),
    '/api/items?category=reading&sort=title&order=asc&limit=500',
  );
  const readingItems = reading.data?.items ?? [];

  const save = useApiMutation<Report, { itemId: number | null; bookTitle: string; body: string }>(
    (input) => ({ path: `/api/book-reports/${week}`, method: 'PUT', body: input }),
  );
  const remove = useApiMutation<void, void>(() => ({
    path: `/api/book-reports/${week}`,
    method: 'DELETE',
  }));
  const changed =
    text.trim() !== (report?.body ?? '') ||
    title.trim() !== (report?.bookTitle ?? '') ||
    item !== (report?.itemId ?? null);

  // Picking a reading item fills the title; the title can still be edited after.
  const pick = (value: string) => {
    if (value === '') {
      setItem(null);
      return;
    }
    const chosen = readingItems.find((candidate) => candidate.id === Number(value));
    if (!chosen) return;
    setItem(chosen.id);
    setTitle(chosen.title);
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (save.isPending) return;
    clear();
    try {
      const result = await save.mutateAsync({ itemId: item, bookTitle: title, body: text });
      setTitle(result.bookTitle);
      setText(result.body);
      setItem(result.itemId);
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
    setTitle('');
    setText('');
    setItem(null);
    client.setQueryData(reportKey(week), null);
    status('Deleted');
  };

  return (
    <form onSubmit={(event) => void submit(event)} className="flex flex-col gap-3">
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
          onChange={(event) => setTitle(event.target.value)}
        />
      </div>
      <Label htmlFor={textId}>Report for the week of {formatDate(week)}</Label>
      <Textarea
        id={textId}
        ref={field}
        rows={14}
        limit={MAX_LENGTH}
        value={text}
        onChange={(event) => setText(event.target.value)}
        className="min-h-64"
      />
      <div className="flex flex-wrap items-center gap-2">
        <Button type="submit" disabled={save.isPending} aria-busy={save.isPending || undefined}>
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
        {changed ? (
          <span className="text-caption text-muted-foreground">Unsaved changes</span>
        ) : null}
      </div>
      <Notice notice={notice} />
    </form>
  );
}

function Week({ week, thisWeek, path }: { week: string; thisWeek: string; path: string }) {
  const query = useReport(week);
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
      {loadError ? <LoadFailed cause={loadError} reload={reload} /> : null}
      {query.data !== undefined ? (
        // A new editor for each week, so one week's unsaved text never shows on another.
        <Editor key={week} week={week} report={query.data} />
      ) : loadError ? null : (
        <Spinner label="Loading the report" />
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
