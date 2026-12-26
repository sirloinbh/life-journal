import type { Db } from './items-store.js';

// The `today_summary` tool (project-standards#1312, docs/ai-tools.md): one day's figures for the home screen.
// It returns counts and totals only, never a name, title or note a person wrote.
export type TodayFigures = { logs: number };

export function formatTodaySummary(date: string, f: TodayFigures) {
  const empty = f.logs === 0;
  const items: { label: string; value: string }[] = [];
  if (f.logs) items.push({ label: 'Item logs', value: String(f.logs) });
  return {
    date,
    headline: empty ? 'Nothing recorded today' : `${f.logs} item log${f.logs === 1 ? '' : 's'}`,
    items,
    empty,
    path: '/',
  };
}

export async function todaySummary(db: Db, date: string) {
  const row = (
    await db.query('SELECT COUNT(*)::int AS logs FROM item_logs WHERE logged_on = $1', [date])
  ).rows[0];
  return formatTodaySummary(date, { logs: row.logs });
}
