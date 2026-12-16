# Habit Tracker v0.9 Alpha 1 — Habit Library 2.0

This standalone test version uses a separate storage key (`habit-tracker-beta-v0.9`). Stable v0.9.0 is at the repository root and retains the original storage key. Alpha has no service worker; import a copy of a stable JSON backup if you want to test real data. Changes in Alpha do not change stable data.

- 25 editable templates: 24 manual and one Apple Health / Shortcuts connected habit.
- Six manual categories, with category filter and suggested type, target, frequency.
- Suggested frequencies include every day, specific days, days per week and times per week; all are editable before saving.
- The six manual habit types and weekly habit behavior from v0.8 are unchanged.
- Connected steps remain unique and retain the existing Shortcuts integration. Native HealthKit integration is deferred.

## Acceptance checks
1. Add habit → Habit Library. Check all six manual categories and the Connected filter.
2. Select Strength training; before saving, check Days per week and 3. Category should be hidden.
3. Select Running; check Times per week and 3. Save, log twice, then undo once.
4. Select Review notes; check Specific days (Mon, Wed, Fri), with category visible.
5. Select a daily quantity, duration, count or limit template; change its target and name, save, and verify in Today.
6. Verify connected steps can only be added once and custom habits are still available.
7. Reload, export/import a copy of the Alpha backup; confirm records persist and stable records stay unchanged.

## Automated checks
```sh
node --check app.js
node --check beta/v09-alpha1/app.js
node beta/v09-alpha1/tests/frequencies.cjs
node beta/v09-alpha1/tests/library.cjs
node beta/v09-alpha1/tests/migration.cjs
node beta/v08-alpha1/tests/regression.cjs
```

Stable v0.9.0 retains schema 5 (no new data migration is needed for users already on v0.8.0). On first valid upgrade from a previous schema, the previous raw data is saved at `habit-tracker-v0.1-pre-v0.8`; Settings offers the pre-upgrade export. The prior v0.6 backup is preserved. Export JSON before major updates.
