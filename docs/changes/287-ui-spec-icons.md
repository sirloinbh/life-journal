# 287 Apply the UI spec and the shared icon map

Part of sirloinbh/project-standards#1221. Compared with design-system v1.1.0 `docs/ui-spec.md` (page layout, icons, element rules). Files delivered by the sync (`components/ui`, `components/layout`, `list-toolbar`, `month-calendar`, `markdown`, `lib/apps.ts`) are not edited here.

## Differences fixed

- Icons: the app imported 12 icons straight from `lucide-react` for meanings the shared map covers. They now come from `lib/icons`: `PreviousIcon`/`NextIcon` (Calendar, Day log, Weeks, Statistics), `DownloadIcon` (Backup, Documents import), `BackIcon` (Documents), `CloseIcon` (Essays, item names, study quiz), `ConfirmIcon` (study quiz), and the menu items `DayLogIcon`, `EditIcon`, `CalendarIcon`, `DashboardIcon`, `SettingsIcon`. Statistics moved from `ChartColumn` (a listed alternate of the dashboard icon) to `ChartLine`, so it differs from Dashboard. One-off icons with no meaning in the map (`FileText`, `Database`, `Wallet`, `ChartLine`, `ListChecks`, `Table2`, `BookOpen`, `CalendarClock`, `CircleCheck`, `CircleCheckBig`) stay on `lucide-react`.
- Bucket list: the review field was a bare `<textarea>` with a copy of the field classes, a raw `text-base` and no `pointer-coarse` text size. It is now the shared `Textarea`.
- Spacing: half steps are gone from the app's own screens (`gap-1.5` to `gap-2`, `p-1.5` to `p-1`, `gap-0.5` to `gap-1`, `mt-0.5` to `mt-1`); the status icon in the calendar legend is 16px (`size-4`), not 14px.

## Not changed

- `components/list-toolbar`, `month-calendar` (`heatmap`, `month-calendar.tsx`) and `markdown` still use `gap-1.5`, `gap-0.5` and `p-0.5`; they are delivered kit files, so the fix belongs in design-system.
- `sign-in.tsx` (managed, from `templates/ui/`) imports `LogOutIcon` from `lucide-react`; it must use `SignOutIcon`. The standards check fails when the file is edited here.
- `lib/apps.ts` (generated) imports `NotebookPen` for the app icon, which the icon check reports once it is on. The generated file has to use `DayLogIcon` or be left out of the rule; that is for project-standards.
- `lib/icons.ts` is the map itself; the check does not apply to it.
- Screenshots: the app has no checked-in visual snapshots.

## Verification

- `eslint` with a temporary local config that adds `iconImportConfig()` (not committed; `eslint.config.mjs` is managed): no report in the app's own files except the managed `sign-in.tsx` and the generated `lib/apps.ts`.
- Format, lint, typecheck, frontend tests and knip (see the PR).
