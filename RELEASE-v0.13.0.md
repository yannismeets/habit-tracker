# Stable v0.13.0 — Final PWA release candidate

Promotes the user-approved v0.13 Alpha 2, including the v0.12 travel/calendar correction. The stable deployment must be at the original GitHub Pages root (not the private preview origin).

## Changes
- New Range habit type: inclusive minimum and maximum, unit and increment, actual totals, explicit zero distinct from no record, success at midnight.
- Daily or specific-day schedules. Historical goal bounds, measured progress chart and CSV support.
- Direct Save habit click handling and sticky save/cancel buttons, as approved in Alpha 2.
- Preserve the existing stable storage key `habit-tracker-v0.1`, previous migration backups and recovery namespace.
- Schema 5 and older supported backups migrate to schema 6. Preserve the original raw data under `habit-tracker-v0.1-pre-v0.13` before migrating. An older version cannot read schema 6; export an original JSON backup before updating.
- Cache version `habit-tracker-v0.13.0` and asset query version `01300`. Service worker still excludes isolated beta paths.
- No changes to Apple Health Shortcuts or native integration. No separate public test site is a substitute for the original stable origin.

## Release verification
- All 118 behavior cases against stable code in three timezones (Europe/Brussels, America/New_York, Pacific/Auckland).
- Seven stable upgrade checks in each timezone, including a 730-day v0.11.0 fixture: all underlying history, weekly goals and derived streak statistics unchanged except the schema number; safe legacy migration, corrupt-data preservation, Range persistence and isolation of Alpha data.
- Range form accepted on private Alpha 2 by the user. Real PWA update/install and offline behavior require device verification.
- Baseline is the v0.11.0 source at commit `cad44960fe73c8ed054d4d08e209dc4e05cb2f5e` (app.js blob `a460c855fade95f3c74f09d98ffa764223614fec`).

## Deploy
Replace the four root release files (app.js, style.css, index.html, sw.js) together in the existing repository. Keep manifest.webmanifest and both app icons unchanged. Include the approved isolated alpha directory and release regression tests for traceability. Run `node tests/release.cjs` in the repository; for a source-only unpack use `BASELINE_APP=/path/to/previous/app.js node tests/release.cjs`.
Verify GitHub Pages successfully publishes the matching commit before telling users to reopen the stable app. The original origin is essential for preserving their browser storage. Export a JSON backup from the old version before opening the new one. Do not import disposable Alpha test data over original stable data.

Once published, confirm on iPhone that existing habits appear, Range can be added, a reload retains data, and the app opens offline. Freeze PWA feature development once accepted and begin native iOS v1.0.
