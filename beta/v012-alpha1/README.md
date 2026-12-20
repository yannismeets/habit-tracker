# Habit Tracker v0.12 Alpha 1 — Final PWA regression candidate

Isolated test URL: `/beta/v012-alpha1/`. The approved v0.11.0 Stable remains at the root. No new features. Data schema 5 remains compatible; isolated key `habit-tracker-beta-v0.12`.

## Bug fix
When traveling west, the user's local calendar may move back one or (near the International Date Line) two days. The earlier saved date validator would reject otherwise legitimate backups containing dates ahead of the destination's local date. v0.12 permits bounded two-day calendar skew on imported/saved data, retains the original date keys and keeps the existing rules that prevent logging future days. Future-started habits are not editable until their original start date. Previously recorded dates are not deleted or moved. Monthly review and selected history date are clamped if the local calendar moves backwards while the app is open.

This is not a solution for arbitrary manual clock changes; dates more than two days ahead still require recovery. Native timezone and HealthKit behavior need physical-device testing.

## Validation
```sh
node --check app.js
node --check beta/v012-alpha1/app.js
node tests/release.cjs
for t in frequencies library monthly setup travel; do node beta/v012-alpha1/tests/$t.cjs; done
```

The stable release regression compares a 730-day fixture to the pinned v0.9.0 source. Use `BASELINE_APP=/path/to/v0.9-app.js` outside a Git checkout. Run date and travel checks in Europe/Brussels, America/New_York and Pacific/Auckland. 99 alpha automated cases (94 inherited, 5 travel). The stable release tests also cover schema-3 migration, preservation of old backup, corrupt storage and isolation.

## Remaining device acceptance
- iPhone PWA install, online/offline and update/reopen without losing habits.
- Verify export/import to Files, local recovery, and existing Apple Health Shortcut (no native integration yet).
- Day/week/month rollover, travel date changes, appearance, accessibility and performance.
- First-time independent onboarding with a new tester.
- Once accepted, freeze the PWA and start the native iOS v1.0 implementation, HealthKit, notifications and verified migration.
