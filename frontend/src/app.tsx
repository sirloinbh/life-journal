import { type QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BookMarked, BookOpen, ChartLine, ListChecks, Milestone, Table2 } from 'lucide-react';
import { type ReactNode, Suspense, useEffect, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useParams } from 'react-router';

import { AccountActions, DraftGate } from './account-drafts';
import { BookReport } from './book-report';
import { OfflineState } from './components/error-screens/error-screens';
import { FeedbackButton } from './components/feedback-button/feedback-button';
import { AppShell, type NavItem } from './components/layout/app-shell';
import { NavTabs } from './components/nav-tabs/nav-tabs';
import { EmptyState } from './components/ui/empty-state';
import { Skeleton } from './components/ui/skeleton';
import { Toaster } from './components/ui/sonner';
import { FirstRunGuide } from './first-run-guide';
import { type Health, healthText } from './health';
import { currentPath, sendFeedback, trackAction } from './lib/feedback';
import { CalendarIcon, DashboardIcon, EditIcon, SettingsIcon } from './lib/icons';
import { createQueryClient } from './lib/query';
import { PageErrorBoundary } from './page-error-boundary';
import {
  BucketList,
  Calendar,
  DataBackup,
  EssayEditor,
  EssayList,
  ItemsTable,
  LevelPage,
  preloadPages,
  SharePage,
  Stats,
  TermsStudy,
  TwelveWeeks,
  Week,
} from './pages';
import { ScrollToTop } from './scroll-to-top';
import { searchContent } from './search-content';
import { SignInGate } from './sign-in';

// #300: the Level menu's goal in plain words; the goal values themselves are entered on the page.
const levelGoal = 'Experiences and culture';

// Every page URL lives here (central docs/directory-rules.md).
const pages = {
  start: '/',
  overview: '/dashboard',
  // #280: Week and 12 weeks are views of the Dashboard; /week and /weeks redirect here.
  week: '/dashboard/week',
  weeks: '/dashboard/weeks',
  essays: '/essays',
  bucketList: '/bucket-list',
  table: '/table',
  calendar: '/calendar',
  bookReport: '/book-report',
  stats: '/stats',
  terms: '/terms',
  // #300: the long-term goal as levels Lv0 to Lv11 (central module, project-standards#1268).
  level: '/level',
  // #1318: the phone share sheet opens here (POST handled by the service worker, then a redirect).
  share: '/share',
  settings: '/settings',
} as const;

// Main menu (LNB) items, in display order. On a phone the first four are the bottom tab bar and the rest open from its
// More tab (navigation="adaptive", #333), so the four most used pages come first: the book report, the other pages, Dashboard (with the Week and
// 12 weeks views), Settings. The book report is the start page (user decision on #273, replacing the day log
// of the shared rule #1128, see AGENTS.project.md): `/` opens this week's report at /book-report/<Sunday>.
const nav: NavItem[] = [
  { to: pages.bookReport, label: 'Book report', icon: BookMarked },
  { to: pages.essays, label: 'Essays', icon: EditIcon },
  { to: pages.bucketList, label: 'Bucket list', icon: ListChecks },
  { to: pages.calendar, label: 'Calendar', icon: CalendarIcon },
  { to: pages.table, label: 'Table view', icon: Table2 },
  { to: pages.stats, label: 'Statistics', icon: ChartLine },
  { to: pages.terms, label: 'Study terms', icon: BookOpen },
  { to: pages.overview, label: 'Dashboard', icon: DashboardIcon },
  { to: pages.level, label: 'Level', icon: Milestone },
  { to: pages.settings, label: 'Settings', icon: SettingsIcon },
];

const healthFailure = (response: Response) =>
  response.ok
    ? 'Cannot check the server status'
    : `Cannot check the server status (HTTP ${response.status})`;

function useHealth() {
  const [health, setHealth] = useState<Health>({ state: 'loading' });
  useEffect(() => {
    fetch('/api/health')
      .then(async (response) => {
        // A proxy error page (nginx 502/504) is HTML: the server answered, so say which status.
        const data = (await response.json().catch(() => null)) as {
          today?: unknown;
          error?: unknown;
        } | null;
        if (response.ok && typeof data?.today === 'string' && data.today) {
          setHealth({ state: 'ok', today: data.today });
        } else if (!response.ok && typeof data?.error === 'string' && data.error) {
          setHealth({ state: 'error', message: data.error });
        } else {
          setHealth({ state: 'error', message: healthFailure(response) });
        }
      })
      .catch(() => setHealth({ state: 'error', message: 'Cannot reach the server' }));
  }, []);
  return health;
}

function Page({
  title,
  description,
  health,
  children,
}: {
  title: string;
  description?: string;
  health: Health;
  children?: ReactNode;
}) {
  return (
    <section aria-labelledby="page-title" className="flex flex-col gap-6">
      <header className="flex flex-col gap-2">
        <h1 id="page-title">{title}</h1>
        {description ? <p className="text-body text-muted-foreground">{description}</p> : null}
        {health.state === 'error' ? (
          <p role="alert" className="text-body-sm text-destructive">
            {healthText(health)}
          </p>
        ) : (
          <p role="status" className="text-caption text-muted-foreground">
            {healthText(health)}
          </p>
        )}
      </header>
      {health.state === 'error' ? (
        <OfflineState
          title="The server cannot be reached"
          onRetry={() => window.location.reload()}
          retryLabel="Check again"
        />
      ) : (
        (children ?? <EmptyState title="No features yet" />)
      )}
    </section>
  );
}

/** The Dashboard: the Week and 12 weeks views behind one choice (#280). */
function DashboardPage({ health, children }: { health: Health; children: ReactNode }) {
  return (
    <Page title="Dashboard" health={health}>
      <NavTabs
        label="Dashboard view"
        items={[
          { to: pages.week, label: 'Week' },
          { to: pages.weeks, label: '12 weeks' },
        ]}
        className="mb-4"
      />
      {children}
    </Page>
  );
}

/** An old address (/week/<date>) opens the new one with the same date. */
function MovedTo({ to }: { to: string }) {
  const { date } = useParams();
  return <Navigate to={date ? `${to}/${date}` : to} replace />;
}

/** `queryClient` is for tests, which use one without retries; the app makes its own once (#158). */
export function App({ queryClient }: { queryClient?: QueryClient }) {
  const health = useHealth();
  // Fetch the other pages' chunks once the first screen has settled.
  useEffect(() => {
    const idle = window.requestIdleCallback ?? ((run: () => void) => window.setTimeout(run, 2000));
    idle(() => void preloadPages());
  }, []);
  const [client] = useState(() => queryClient ?? createQueryClient());
  return (
    <QueryClientProvider client={client}>
      <BrowserRouter>
        <ScrollToTop />
        <SignInGate>
          <DraftGate>
            <FirstRunGuide>
              <AppShell
                appName="Life Journal"
                navigation="adaptive"
                nav={nav}
                actions={<AccountActions />}
                searchContent={searchContent}
              >
                <PageErrorBoundary>
                  <Suspense
                    fallback={
                      <div role="status" aria-label="Loading the page">
                        <Skeleton className="h-40 w-full" />
                      </div>
                    }
                  >
                    <Routes>
                      <Route
                        path={pages.start}
                        element={<Navigate to={pages.bookReport} replace />}
                      />
                      <Route path={pages.overview} element={<Navigate to={pages.week} replace />} />
                      <Route
                        path={`${pages.bucketList}/:category?`}
                        element={
                          <Page title="Bucket list" health={health}>
                            <BucketList path={pages.bucketList} />
                          </Page>
                        }
                      />
                      <Route
                        path={pages.table}
                        element={
                          <Page title="Table view" health={health}>
                            <ItemsTable bucketListPath={pages.bucketList} />
                          </Page>
                        }
                      />
                      <Route
                        path={`${pages.calendar}/:month?`}
                        element={
                          <Page title="Calendar" health={health}>
                            <Calendar path={pages.calendar} bucketListPath={pages.bucketList} />
                          </Page>
                        }
                      />
                      <Route
                        path={`${pages.bookReport}/:week?`}
                        element={
                          <Page title="Book report" health={health}>
                            <BookReport path={pages.bookReport} />
                          </Page>
                        }
                      />
                      <Route
                        path={`${pages.week}/:date?`}
                        element={
                          <DashboardPage health={health}>
                            <Week
                              path={pages.week}
                              reportPath={pages.bookReport}
                              bucketListPath={pages.bucketList}
                            />
                          </DashboardPage>
                        }
                      />
                      <Route
                        path={`${pages.weeks}/:date?`}
                        element={
                          <DashboardPage health={health}>
                            <TwelveWeeks
                              path={pages.weeks}
                              weekPath={pages.week}
                              reportPath={pages.bookReport}
                            />
                          </DashboardPage>
                        }
                      />
                      <Route path="/week/:date?" element={<MovedTo to={pages.week} />} />
                      <Route path="/weeks/:date?" element={<MovedTo to={pages.weeks} />} />
                      <Route
                        path={pages.essays}
                        element={
                          <Page title="Essays" health={health}>
                            <EssayList path={pages.essays} />
                          </Page>
                        }
                      />
                      <Route
                        path={`${pages.essays}/:id`}
                        element={
                          <Page title="Essay" health={health}>
                            <EssayEditor path={pages.essays} />
                          </Page>
                        }
                      />
                      <Route
                        path={`${pages.stats}/:year?`}
                        element={
                          <Page title="Statistics" health={health}>
                            <Stats path={pages.stats} bucketListPath={pages.bucketList} />
                          </Page>
                        }
                      />
                      <Route
                        path={`${pages.terms}/:domain?`}
                        element={
                          <Page title="Study terms" health={health}>
                            <TermsStudy path={pages.terms} />
                          </Page>
                        }
                      />
                      <Route
                        path={pages.share}
                        element={
                          <Page title="Share" health={health}>
                            <SharePage bucketListPath={pages.bucketList} />
                          </Page>
                        }
                      />
                      <Route path={pages.level} element={<LevelPage goal={levelGoal} />} />
                      <Route
                        path={pages.settings}
                        element={
                          <Page title="Settings" health={health}>
                            <DataBackup />
                            <FeedbackButton
                              onSend={async ({ category, message }) => {
                                await sendFeedback({ category, message, path: currentPath() });
                                trackAction('send-feedback');
                              }}
                              className="self-start"
                            />
                          </Page>
                        }
                      />
                      <Route path="*" element={<Navigate to={pages.start} replace />} />
                    </Routes>
                  </Suspense>
                </PageErrorBoundary>
              </AppShell>
              <Toaster />
            </FirstRunGuide>
          </DraftGate>
        </SignInGate>
      </BrowserRouter>
    </QueryClientProvider>
  );
}
