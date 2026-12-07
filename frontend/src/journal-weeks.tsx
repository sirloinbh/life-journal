import { Link, Navigate, useParams } from 'react-router';

import { useAllReports, useReport } from './book-report-data';
import { LoadingRegion } from './components/load-state/load-state';
import { addDays, lastWeeks, weekDays, weekStart } from './components/period-nav/periods';
import { Button } from './components/ui/button';
import { itemAnchor } from './items';
import { formatDate, serviceToday } from './lib/format';
import { NextIcon, PreviousIcon } from './lib/icons';
import { apiKey, useApiQuery } from './lib/query';
import { LoadFailed } from './load-failed';
import { ReportStreak, ReportTimeline, WeekHeatmap } from './report-weeks';
import { useSettledError } from './settled-error';
import { isDate } from './week-dates';

// #235, #273: the Week and 12-week views. They read the weekly book reports (GET /api/book-reports) and, for
// the week, the items completed on each day (the calendar).

type DoneItem = { id: number; category: string; title: string; completedDate: string | null };

const excerpt = (body: string) => {
  const line = body.split('\n', 1)[0] ?? '';
  return line.length > 120 ? `${line.slice(0, 120)}…` : line;
};

/** The items completed in the week: its days can fall in two months, so the calendar is read for each. */
function useDoneItems(from: string, to: string) {
  const first = from.slice(0, 7);
  const second = to.slice(0, 7);
  const one = useApiQuery<{ items: DoneItem[] }>(
    apiKey('/api/calendar', first),
    `/api/calendar?month=${first}`,
  );
  const two = useApiQuery<{ items: DoneItem[] }>(
    apiKey('/api/calendar', second),
    `/api/calendar?month=${second}`,
    { enabled: second !== first },
  );
  const items = [...(one.data?.items ?? []), ...(second === first ? [] : (two.data?.items ?? []))];
  const ready = one.data !== undefined && (second === first || two.data !== undefined);
  return { items, ready, failed: one.error ?? (second === first ? null : two.error) };
}

function WeekNav({ start, today, path }: { start: string; today: string; path: string }) {
  const thisWeek = weekStart(today);
  return (
    <nav aria-label="Week" className="flex flex-wrap items-center gap-2">
      <Button asChild variant="outline" size="sm">
        <Link to={`${path}/${addDays(start, -7)}`}>
          <PreviousIcon aria-hidden="true" />
          Previous week
        </Link>
      </Button>
      {start < thisWeek ? (
        <Button asChild variant="outline" size="sm">
          <Link to={`${path}/${addDays(start, 7)}`}>
            Next week
            <NextIcon aria-hidden="true" />
          </Link>
        </Button>
      ) : null}
      <Button asChild variant="ghost" size="sm">
        <Link to={`${path}/${thisWeek}`} aria-current={start === thisWeek ? 'date' : undefined}>
          This week
        </Link>
      </Button>
    </nav>
  );
}

export function Week({
  path,
  reportPath,
  bucketListPath,
}: {
  path: string;
  reportPath: string;
  bucketListPath: string;
}) {
  const { date } = useParams();
  const today = serviceToday();
  const start = weekStart(date !== undefined && isDate(date) ? date : today);
  const days = weekDays(start);
  const last = days[6] ?? start;
  const report = useReport(start);
  const done = useDoneItems(start, last);
  const reportError = useSettledError(report);
  // The address always names the Sunday that starts the week.
  if (date !== start) return <Navigate to={`${path}/${start}`} replace />;

  const doneByDay = new Map<string, DoneItem[]>();
  for (const item of done.items) {
    const day = item.completedDate;
    if (!day || day < start || day > last) continue;
    const known = doneByDay.get(day) ?? [];
    if (!known.some((other) => other.id === item.id)) doneByDay.set(day, [...known, item]);
  }

  return (
    <div className="flex flex-col gap-4">
      <WeekNav start={start} today={today} path={path} />
      <p className="text-body-sm text-muted-foreground">
        {formatDate(start)} to {formatDate(last)}
      </p>
      {reportError ? (
        <LoadFailed
          cause={reportError}
          reload={async () => {
            await report.refetch();
          }}
        />
      ) : null}
      {report.data !== undefined ? (
        <section
          aria-labelledby="week-report"
          className="flex flex-col gap-1 rounded-md border px-3 py-2"
        >
          <h2 id="week-report" className="text-body-sm font-medium">
            Book report
          </h2>
          {report.data ? (
            <Link
              to={`${reportPath}/${start}`}
              className="flex flex-col gap-1 underline-offset-4 hover:underline"
            >
              <span className="text-body-sm wrap-anywhere">{report.data.bookTitle}</span>
              <span className="text-caption wrap-anywhere text-muted-foreground">
                {excerpt(report.data.body)}
              </span>
            </Link>
          ) : (
            <Link
              to={`${reportPath}/${start}`}
              className="text-body-sm underline-offset-4 hover:underline"
            >
              No report this week. Write it
            </Link>
          )}
        </section>
      ) : reportError ? null : (
        <LoadingRegion label="Loading the week" shape="card" />
      )}
      {report.data !== undefined && (done.ready || done.failed) ? (
        <ol aria-label="Days of the week" className="flex flex-col gap-2">
          {days.map((day) => {
            const items = doneByDay.get(day) ?? [];
            return (
              <li key={day} className="flex flex-col gap-1 rounded-md border px-3 py-2">
                <span className="text-body-sm font-medium">{formatDate(day)}</span>
                {items.length > 0 ? (
                  <ul aria-label={`Done on ${day}`} className="flex flex-col">
                    {items.map((item) => (
                      <li key={item.id} className="text-caption text-muted-foreground">
                        Done:{' '}
                        <Link
                          to={`${bucketListPath}/${item.category}#${itemAnchor(item.id)}`}
                          className="underline-offset-4 hover:underline"
                        >
                          {item.title}
                        </Link>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <span className="text-caption text-muted-foreground">Nothing completed</span>
                )}
              </li>
            );
          })}
        </ol>
      ) : null}
    </div>
  );
}

export function TwelveWeeks({
  path,
  weekPath,
  reportPath,
}: {
  path: string;
  weekPath: string;
  reportPath: string;
}) {
  const { date } = useParams();
  const today = serviceToday();
  const valid = date !== undefined && isDate(date);
  const weeks = lastWeeks(valid ? date : today, 12);
  const first = weeks[0] ?? today;
  const lastStart = weeks[11] ?? today;
  const reports = useAllReports();
  const loadError = useSettledError(reports);
  if (date !== undefined && !valid) return <Navigate to={path} replace />;

  const titles = new Map(
    (reports.data?.reports ?? []).map((row) => [row.weekStart, row.bookTitle]),
  );
  return (
    <div className="flex flex-col gap-4">
      <nav aria-label="12 weeks" className="flex flex-wrap items-center gap-2">
        <Button asChild variant="outline" size="sm">
          <Link to={`${path}/${addDays(first, -1)}`}>
            <PreviousIcon aria-hidden="true" />
            Previous 12 weeks
          </Link>
        </Button>
        {lastStart < weekStart(today) ? (
          <Button asChild variant="outline" size="sm">
            <Link to={`${path}/${addDays(lastStart, 84)}`}>
              Next 12 weeks
              <NextIcon aria-hidden="true" />
            </Link>
          </Button>
        ) : null}
        <Button asChild variant="ghost" size="sm">
          <Link to={path}>Latest</Link>
        </Button>
      </nav>
      {loadError ? (
        <LoadFailed
          cause={loadError}
          reload={async () => {
            await reports.refetch();
          }}
        />
      ) : null}
      {reports.data ? <ReportStreak reports={reports.data.reports} today={today} /> : null}
      {reports.data ? (
        <WeekHeatmap
          reports={reports.data.reports}
          endDate={valid ? date : today}
          weekPath={weekPath}
        />
      ) : null}
      {reports.data ? (
        <ReportTimeline
          reports={reports.data.reports}
          endDate={valid ? date : today}
          weekPath={weekPath}
          writePath={`${reportPath}/${weekStart(today)}`}
        />
      ) : null}
      {reports.data ? (
        <ol aria-label="Weeks" className="flex flex-col gap-2">
          {[...weeks].reverse().map((start) => {
            const title = titles.get(start);
            return (
              <li key={start}>
                <Link
                  to={`${weekPath}/${start}`}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-md border px-3 py-2 hover:bg-accent"
                >
                  <span className="text-body-sm font-medium">
                    {formatDate(start)} to {formatDate(addDays(start, 6))}
                  </span>
                  <span className="text-caption wrap-anywhere text-muted-foreground">
                    {title === undefined ? 'No report' : `Report: ${title}`}
                  </span>
                </Link>
              </li>
            );
          })}
        </ol>
      ) : loadError ? null : (
        <LoadingRegion label="Loading the weeks" />
      )}
    </div>
  );
}
