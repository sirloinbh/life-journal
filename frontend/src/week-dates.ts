// #235: week arithmetic for the Week and 12-week views, on YYYY-MM-DD strings. Weeks start on Sunday,
// like the calendar.

const utc = (date: string) => new Date(`${date}T00:00:00Z`);
const text = (day: Date) => day.toISOString().slice(0, 10);

/** A real date in YYYY-MM-DD form, from 0001-01-01. */
export const isDate = (value: string) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || value < '0001-01-01') return false;
  const day = utc(value);
  return !Number.isNaN(day.getTime()) && text(day) === value;
};

/** The Sunday that starts the week of a date (#272). */
export const weekStartOf = (date: string) => {
  const day = utc(date);
  day.setUTCDate(day.getUTCDate() - day.getUTCDay());
  return text(day);
};

/** The date `weeks` weeks after (or before, when negative) a date, or null when it falls outside the real calendar. */
export const shiftWeeks = (date: string, weeks: number) => {
  const day = utc(date);
  day.setUTCDate(day.getUTCDate() + weeks * 7);
  const shifted = text(day);
  return isDate(shifted) ? shifted : null;
};
