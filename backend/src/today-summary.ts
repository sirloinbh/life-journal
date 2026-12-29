import type { Db } from './items-store.js';
import { serviceTimeZone } from './standard/http.js';

// The `today_summary` tool (project-standards#1312, docs/ai-tools.md): one day's figures for the home screen.
// It returns counts and totals only, never a name, title or note a person wrote.
export type TodayFigures = { completed: number; essays: number; reports: number; logs: number };

// At most four pairs: the tool promises no more (ai-tools.ts).
const KINDS = [
  { key: 'completed', label: 'Completed items', one: 'completed item', many: 'completed items' },
  { key: 'essays', label: 'Essays', one: 'essay', many: 'essays' },
  { key: 'reports', label: 'Book reports', one: 'book report', many: 'book reports' },
  { key: 'logs', label: 'Item logs', one: 'item log', many: 'item logs' },
] as const satisfies readonly {
  key: keyof TodayFigures;
  label: string;
  one: string;
  many: string;
}[];

export function formatTodaySummary(date: string, figures: TodayFigures) {
  const recorded = KINDS.filter(({ key }) => figures[key] > 0);
  return {
    date,
    headline:
      recorded
        .map(({ key, one, many }) => `${figures[key]} ${figures[key] === 1 ? one : many}`)
        .join(', ') || 'Nothing recorded today',
    items: recorded.map(({ key, label }) => ({ label, value: String(figures[key]) })),
    empty: recorded.length === 0,
    path: '/',
  };
}

export async function todaySummary(db: Db, date: string) {
  // A report has no day of its own, only its week, so the days it was first and last saved count. The bounds are the
  // start of the day and of the next one in the service time zone.
  const { rows } = await db.query<TodayFigures>(
    `WITH day AS (
       SELECT $1::date::timestamp AT TIME ZONE $2::text AS begins,
              ($1::date + 1)::timestamp AT TIME ZONE $2::text AS ends
     )
     SELECT
       (SELECT count(*)::int FROM items WHERE status = 'done' AND completed_date = $1::date) AS completed,
       (SELECT count(*)::int FROM essays WHERE written_date = $1::date) AS essays,
       (SELECT count(*)::int FROM book_reports, day
         WHERE (created_at >= begins AND created_at < ends)
            OR (updated_at >= begins AND updated_at < ends)) AS reports,
       (SELECT count(*)::int FROM item_logs WHERE logged_on = $1::date) AS logs`,
    [date, serviceTimeZone],
  );
  const figures = rows[0];
  if (!figures) throw new Error('The figures of the day were not returned');
  return formatTodaySummary(date, figures);
}
