import { useQuery } from '@tanstack/react-query';

import { RequestError, requestJson } from './lib/api';
import { apiKey } from './lib/query';

// #272, #273: the weekly book report as the book report page and the Week view read it.

export type Report = {
  weekStart: string;
  itemId: number | null;
  bookTitle: string;
  body: string;
  createdAt: string;
  updatedAt: string;
};

export const reportKey = (week: string) => apiKey('/api/book-reports', 'report', week);

/** The report of a week, or null when that week has none (the server answers 404). */
export function useReport(week: string) {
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

/** A report in the list (#436): its first line, cut at 120 characters, and the length of its text, not the text itself. */
export type ReportSummary = Pick<Report, 'weekStart' | 'itemId' | 'bookTitle'> & {
  excerpt: string;
  textLength: number;
};
export const allReportsKey = apiKey('/api/book-reports', 'all');
/** Every weekly report, newest first (the server caps the list at 500 weeks): the streak and the 12 weeks read this one list. */
export function useAllReports() {
  return useQuery<{ reports: ReportSummary[] }, RequestError>({
    queryKey: allReportsKey,
    queryFn: async ({ signal }) => {
      const data = await requestJson<{ reports?: ReportSummary[] }>(
        '/api/book-reports?from=2000-01-01',
        {
          signal,
        },
      );
      return { reports: data.reports ?? [] };
    },
  });
}
