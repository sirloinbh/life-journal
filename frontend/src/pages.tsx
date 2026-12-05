import { lazyPage } from './lib/lazy-page';

// #328: each page is its own chunk; the start page stays in the entry bundle. The app preloads the rest when the browser is idle.
export const DataBackup = lazyPage(() => import('./backup').then((m) => m.DataBackup));
export const BucketList = lazyPage(() => import('./bucket-list').then((m) => m.BucketList));
export const Calendar = lazyPage(() => import('./calendar').then((m) => m.Calendar));
export const EssayEditor = lazyPage(() => import('./essays').then((m) => m.EssayEditor));
export const EssayList = lazyPage(() => import('./essays').then((m) => m.EssayList));
export const ItemsTable = lazyPage(() => import('./items-table').then((m) => m.ItemsTable));
export const TwelveWeeks = lazyPage(() => import('./journal-weeks').then((m) => m.TwelveWeeks));
export const Week = lazyPage(() => import('./journal-weeks').then((m) => m.Week));
export const LevelPage = lazyPage(() => import('./level/level-page').then((m) => m.LevelPage));
export const SharePage = lazyPage(() => import('./share-page').then((m) => m.SharePage));
export const Stats = lazyPage(() => import('./stats').then((m) => m.Stats));
export const TermsStudy = lazyPage(() => import('./terms-study').then((m) => m.TermsStudy));

const all = [
  DataBackup,
  BucketList,
  Calendar,
  EssayEditor,
  EssayList,
  ItemsTable,
  TwelveWeeks,
  Week,
  LevelPage,
  SharePage,
  Stats,
  TermsStudy,
];

/** Loads every page chunk; a failure is ignored here because the page itself retries when it is opened. */
export const preloadPages = () => Promise.allSettled(all.map((page) => page.preload()));
