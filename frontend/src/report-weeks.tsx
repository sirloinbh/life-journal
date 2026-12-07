import { Link } from 'react-router';

import type { ReportSummary } from './book-report-data';
import { Streak } from './components/achievement/streak';
import { Timeline, TimelineItem } from './components/list/timeline';
import { addDays, lastWeeks } from './components/period-nav/periods';
import { Button } from './components/ui/button';
import { EmptyState } from './components/ui/empty-state';
import { formatDate } from './lib/format';
import { cn } from './lib/utils';
import { reportStreaks, type WeekState, weekState } from './report-streak';

// #337: the weekly report habit on the 12 weeks view and the book report page: a streak in weeks, a heatmap with one cell
// per week, and a timeline of the reports. The streak is static, so it needs no reduced-motion handling, and nothing here
// is animated.

const STATE_TEXT: Record<WeekState, string> = {
  written: 'Report written',
  partial: 'Short report',
  none: 'No report',
};
const STATE_MARK: Record<WeekState, string> = { written: '●', partial: '◐', none: '○' };
const STATE_STYLE: Record<WeekState, string> = {
  written: 'border-primary bg-primary text-primary-foreground',
  partial: 'border-primary bg-primary/25',
  none: 'border-border bg-transparent text-muted-foreground',
};

/** The current and longest streak in weeks. */
export function ReportStreak({ reports, today }: { reports: ReportSummary[]; today: string }) {
  const { current, longest } = reportStreaks(
    reports.map((report) => report.weekStart),
    today,
  );
  return (
    <Streak
      count={current}
      best={longest}
      unit="week"
      note={current === 0 ? 'Write this week’s report to start a streak' : undefined}
    />
  );
}

/** One cell per week, oldest first, each a link to the week with its state in words. */
export function WeekHeatmap({
  reports,
  endDate,
  weekPath,
}: {
  reports: ReportSummary[];
  endDate: string;
  weekPath: string;
}) {
  const byWeek = new Map(reports.map((report) => [report.weekStart, report]));
  const weeks = lastWeeks(endDate, 12);
  return (
    <figure className="flex flex-col gap-2">
      <figcaption className="text-body-sm font-medium">Reports in the last 12 weeks</figcaption>
      <ol aria-label="Report heatmap" className="grid grid-cols-6 gap-2 sm:grid-cols-12">
        {weeks.map((start) => {
          const state = weekState(byWeek.get(start));
          return (
            <li key={start}>
              <Link
                to={`${weekPath}/${start}`}
                aria-label={`${formatDate(start)} to ${formatDate(addDays(start, 6))}: ${STATE_TEXT[state]}`}
                className={cn(
                  'flex min-h-11 flex-col items-center justify-center rounded-md border text-caption outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50',
                  STATE_STYLE[state],
                )}
              >
                <span aria-hidden="true">{STATE_MARK[state]}</span>
                <span aria-hidden="true">{start.slice(5).replace('-', '/')}</span>
              </Link>
            </li>
          );
        })}
      </ol>
      <p className="text-caption text-muted-foreground">
        {STATE_MARK.written} report written, {STATE_MARK.partial} short report (under 100
        characters), {STATE_MARK.none} no report. Each cell is a week, oldest first.
      </p>
    </figure>
  );
}

const excerpt = (body: string) => {
  const line = body.trim().split('\n', 1)[0] ?? '';
  return line.length > 120 ? `${line.slice(0, 120)}…` : line;
};

/** The reports of the shown weeks as a vertical timeline, newest first. */
export function ReportTimeline({
  reports,
  endDate,
  weekPath,
  writePath,
}: {
  reports: ReportSummary[];
  endDate: string;
  weekPath: string;
  /** Where this week's report is written. */
  writePath: string;
}) {
  const shown = new Set(lastWeeks(endDate, 12));
  const rows = reports.filter((report) => shown.has(report.weekStart));
  if (rows.length === 0) {
    return (
      <EmptyState
        headingLevel="h3"
        title="No reports in these 12 weeks"
        description="One short report a week starts a streak."
        action={
          <Button asChild>
            <Link to={writePath}>Write this week’s report</Link>
          </Button>
        }
      />
    );
  }
  return (
    <section aria-labelledby="report-timeline" className="flex flex-col gap-2">
      <h2 id="report-timeline" className="text-body-sm font-medium">
        Report timeline
      </h2>
      <Timeline aria-label="Reports, newest first">
        {rows.map((report) => (
          <TimelineItem
            key={report.weekStart}
            title={
              <Link
                to={`${weekPath}/${report.weekStart}`}
                className="wrap-anywhere underline-offset-4 hover:underline"
              >
                {report.bookTitle}
              </Link>
            }
            time={formatDate(report.weekStart)}
            dateTime={report.weekStart}
          >
            <span className="wrap-anywhere">{excerpt(report.body)}</span>
          </TimelineItem>
        ))}
      </Timeline>
    </section>
  );
}
