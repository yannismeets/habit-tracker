# Habit Tracker v0.11 Alpha 1 — Onboarding & usability

Standalone Alpha at `/beta/v011-alpha1/`, with its own local storage key `habit-tracker-beta-v0.11`. The approved Alpha was promoted to v0.11.0 Stable at the repository root; the older isolated Alpha pages remain available. Includes Monthly Reviews from v0.10.

## Changes
- New users see onboarding: start with selected starter templates, start empty, explore the demo, or import an existing backup. Demo data is never silently added.
- Settings → Reorder habits: move active habits up/down within Morning, General, Evening or Weekly habits. Only the habit array order changes, not identifiers, check-ins or streaks.
- Settings → Your data: clear JSON export/import, last export requested, and a reminder to export regularly.
- Best-effort local recovery copy: captures the previous saved real data on the first change of a day, and before reset, permanent habit deletion or import. One local recovery copy is kept, up to 250,000 characters, if storage permits; it can be exported or restored after confirmation. It is not a cloud/device backup and does not survive clearing site data. Demo data is excluded.
- Existing data schema stays at version 5. Stable and Alpha are isolated. Native HealthKit, system reminders and migration into the native app are planned for v1.0; no new permissions or backend are added.

## Acceptance checks
1. Open a fresh Alpha. Choose starters, verify no fake history, and reload.
2. On another fresh browser/profile or after trying demo then Start fresh, try starting empty and exploring the demo.
3. Add two habits in one section; reorder in Settings. Verify Today and History keep the new order, checks and streaks.
4. Verify Monthly Review still works; open a previous month if history is available.
5. Export JSON and check last export requested. After a real change, verify local recovery copy appears in Settings.
6. Make a separate JSON backup, restore a test recovery copy, and verify state; import an invalid file and verify nothing changes.
7. Test on physical iPhone, including dark mode, storage and offline behavior.

## Automated checks
```sh
node --check beta/v011-alpha1/app.js
node beta/v011-alpha1/tests/frequencies.cjs
node beta/v011-alpha1/tests/library.cjs
node beta/v011-alpha1/tests/monthly.cjs
node beta/v011-alpha1/tests/setup.cjs
```
94 cases: 40 frequency, 28 library, 17 monthly review, 9 onboarding/order/recovery.
