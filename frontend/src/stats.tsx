import { CircleCheckBig, Star, Wallet } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link, Navigate, useParams } from 'react-router';

import { BarChart } from './components/chart/chart';
import { DonutChart } from './components/chart/share-chart';
import { Disclosure } from './components/disclosure/disclosure';
import { KpiCard } from './components/kpi-card/kpi-card';
import { LoadingRegion } from './components/load-state/load-state';
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from './components/table/table';
import { Button } from './components/ui/button';
import { categories, formatKrw, itemAnchor } from './items';
import { formatDate, serviceToday } from './lib/format';
import { NextIcon, PreviousIcon } from './lib/icons';
import { apiKey, useApiQuery } from './lib/query';
import { LoadFailed } from './load-failed';
import { useSettledError } from './settled-error';

// #212: one year of completed items. The server applies the counting rules recorded on #212: only done
// items by completed date, spending as the sum of their costs, unrated items left out of averages.

type CategoryStats = {
  category: string;
  completed: number;
  rated: number;
  averageRating: number | null;
  spendingKrw: number;
};
type TopItem = {
  id: number;
  category: string;
  title: string;
  rating: number;
  completedDate: string;
};
type YearStats = {
  year: string;
  completed: number;
  spendingKrw: number;
  months: {
    month: string;
    total: number;
    spendingKrw?: number;
    categories: Record<string, number>;
  }[];
  categories: CategoryStats[];
  topRated: TopItem[];
};

const isYear = (value: string) => /^\d{4}$/.test(value) && value !== '0000';
const shiftYear = (year: string, step: number) => {
  const shifted = String(Number(year) + step).padStart(4, '0');
  return isYear(shifted) ? shifted : null;
};

const monthName = new Intl.DateTimeFormat('en-US', { month: 'short', timeZone: 'UTC' });
const monthLabel = (month: string) => monthName.format(new Date(`${month}-01T00:00:00Z`));
const categoryLabel = (key: string) =>
  categories.find((category) => category.key === key)?.label ?? key;
const average = (value: number | null) => (value === null ? 'No ratings' : `${value}/5`);

function Section({ title, children }: { title: string; children: ReactNode }) {
  const id = `stats-${title.toLowerCase().replaceAll(' ', '-')}`;
  return (
    <section aria-labelledby={id} className="flex flex-col gap-3">
      <h3 id={id}>{title}</h3>
      {children}
    </section>
  );
}

function YearNav({ year, path }: { year: string; path: string }) {
  const previous = shiftYear(year, -1);
  const next = shiftYear(year, 1);
  const current = serviceToday().slice(0, 4);
  // The links stay mounted while the year changes, so the one pressed keeps the keyboard focus.
  return (
    <nav aria-label="Year" className="flex flex-wrap items-center gap-2">
      {previous ? (
        <Button asChild variant="outline" size="sm">
          <Link to={`${path}/${previous}`}>
            <PreviousIcon aria-hidden="true" />
            Previous year
          </Link>
        </Button>
      ) : null}
      <Button asChild variant="ghost" size="sm">
        <Link to={`${path}/${current}`} aria-current={year === current ? 'date' : undefined}>
          This year
        </Link>
      </Button>
      {next ? (
        <Button asChild variant="outline" size="sm">
          <Link to={`${path}/${next}`}>
            Next year
            <NextIcon aria-hidden="true" />
          </Link>
        </Button>
      ) : null}
    </nav>
  );
}

/** Completed items per month as a bar chart (its values are also a table for screen readers). */
function MonthBars({ months }: { months: YearStats['months'] }) {
  return (
    <BarChart
      title="Completed items per month"
      valueLabel="Completed"
      data={months.map(({ month, total }) => ({ label: monthLabel(month), value: total }))}
    />
  );
}

/** The share of each category in the completed items. */
function CategoryShare({ rows }: { rows: CategoryStats[] }) {
  return (
    <DonutChart
      title="Completed items by category"
      data={rows.map((row) => ({ label: categoryLabel(row.category), value: row.completed }))}
    />
  );
}

/** The overall average rating, weighted by how many items each category rated. */
function overallAverage(rows: CategoryStats[]) {
  const rated = rows.reduce((sum, row) => sum + row.rated, 0);
  if (rated === 0) return null;
  const total = rows.reduce((sum, row) => sum + (row.averageRating ?? 0) * row.rated, 0);
  return Math.round((total / rated) * 100) / 100;
}

/** The table behind the bars, split by category. */
function MonthTable({ stats }: { stats: YearStats }) {
  return (
    <Table label="Completed per month and category" className="min-w-[36rem]">
      <TableCaption className="sr-only">Completed per month and category</TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead scope="col">Month</TableHead>
          {stats.categories.map(({ category }) => (
            <TableHead key={category} scope="col">
              {categoryLabel(category)}
            </TableHead>
          ))}
          <TableHead scope="col">Total</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {stats.months.map(({ month, total, categories: counts }) => (
          <TableRow key={month}>
            <TableHead scope="row">{monthLabel(month)}</TableHead>
            {stats.categories.map(({ category }) => (
              <TableCell key={category}>{counts[category] ?? 0}</TableCell>
            ))}
            <TableCell>{total}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

// Tighter cells, and names and headings that may wrap, so the table fits a phone without scrolling.
function CategoryTable({ rows }: { rows: CategoryStats[] }) {
  return (
    <Table label="Completed, average rating, and spending by category">
      <TableCaption className="sr-only">
        Completed, average rating, and spending by category
      </TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead scope="col">Category</TableHead>
          <TableHead scope="col" numeric>
            Completed
          </TableHead>
          <TableHead scope="col" numeric>
            Average rating
          </TableHead>
          <TableHead scope="col" numeric>
            Spending
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map((row) => (
          <TableRow key={row.category}>
            <TableHead scope="row">{categoryLabel(row.category)}</TableHead>
            <TableCell numeric className="whitespace-nowrap">
              {row.completed}
            </TableCell>
            <TableCell numeric className="whitespace-nowrap">
              {average(row.averageRating)}
            </TableCell>
            <TableCell numeric className="whitespace-nowrap">
              {formatKrw(row.spendingKrw)}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

function TopRated({ items, bucketListPath }: { items: TopItem[]; bucketListPath: string }) {
  if (items.length === 0) {
    return <p className="text-body-sm text-muted-foreground">No rated items this year.</p>;
  }
  return (
    <ol aria-label="Top rated" className="flex list-decimal flex-col gap-2 pl-6">
      {items.map((item) => (
        <li key={item.id}>
          <Link
            to={`${bucketListPath}/${item.category}#${itemAnchor(item.id)}`}
            className="font-medium wrap-anywhere text-primary underline-offset-4 hover:underline"
          >
            {item.title}
          </Link>
          <span className="block text-caption text-muted-foreground">
            {categoryLabel(item.category)} · Rating {item.rating}/5 ·{' '}
            {formatDate(item.completedDate)}
          </span>
        </li>
      ))}
    </ol>
  );
}

function Year({
  year,
  path,
  bucketListPath,
}: {
  year: string;
  path: string;
  bucketListPath: string;
}) {
  const query = useApiQuery<YearStats>(apiKey('/api/stats', year), `/api/stats?year=${year}`);
  const loadError = useSettledError(query);
  const reload = async () => {
    await query.refetch();
  };
  const stats = query.data;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2>{Number(year)}</h2>
        <YearNav year={year} path={path} />
      </div>
      {loadError ? <LoadFailed cause={loadError} reload={reload} /> : null}
      {stats ? (
        <>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <KpiCard
              label="Completed"
              value={String(stats.completed)}
              unit={stats.completed === 1 ? 'item' : 'items'}
              icon={<CircleCheckBig aria-hidden="true" className="size-4" />}
              foot={`Done in ${Number(year)}`}
            />
            <KpiCard
              label="Average rating"
              value={average(overallAverage(stats.categories))}
              unit=""
              icon={<Star aria-hidden="true" className="size-4" />}
              foot="Rated items only"
            />
            <KpiCard
              label="Spending"
              value={formatKrw(stats.spendingKrw)}
              unit=""
              icon={<Wallet aria-hidden="true" className="size-4" />}
              trend={
                stats.months.every((month) => month.spendingKrw !== undefined)
                  ? stats.months.map((month) => month.spendingKrw ?? 0)
                  : undefined
              }
              trendLabel="Spending per month, January to December"
              foot="Total cost of the items done"
            />
          </div>
          {stats.completed === 0 ? (
            <p className="text-body-sm text-muted-foreground">
              Nothing was completed in {Number(year)}.
            </p>
          ) : (
            <>
              <Section title="Completed per month">
                <MonthBars months={stats.months} />
                <Disclosure summary="Show the table: completed per month and category">
                  <div className="p-3">
                    <MonthTable stats={stats} />
                  </div>
                </Disclosure>
              </Section>
              <Section title="By category">
                <CategoryShare rows={stats.categories} />
                <Disclosure summary="Show the table: completed, rating and spending by category">
                  <div className="p-3">
                    <CategoryTable rows={stats.categories} />
                  </div>
                </Disclosure>
              </Section>
              <Section title="Top rated">
                <TopRated items={stats.topRated} bucketListPath={bucketListPath} />
              </Section>
            </>
          )}
        </>
      ) : loadError ? null : (
        <LoadingRegion label="Loading the statistics" shape="cards" />
      )}
    </div>
  );
}

export function Stats({ path, bucketListPath }: { path: string; bucketListPath: string }) {
  const { year } = useParams();
  if (!year || !isYear(year)) {
    return <Navigate to={`${path}/${serviceToday().slice(0, 4)}`} replace />;
  }
  // No key per year: the year links stay mounted, so the one just pressed keeps the keyboard focus.
  return <Year year={year} path={path} bucketListPath={bucketListPath} />;
}
