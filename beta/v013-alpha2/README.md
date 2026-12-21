# Habit Tracker v0.13 Alpha 2 — Range habits

This is an isolated successor to the approved v0.12 Alpha 1. The root stable app and earlier alphas are unchanged. Expected deployment path: `/beta/v013-alpha2/`. The alpha uses a separate storage key (`habit-tracker-beta-v0.13`) and has no service worker or independent PWA manifest.

## Alpha 2 fix
The Save habit button now invokes the form handler directly on click, and remains reachable while scrolling. Native submit is also supported for keyboard input. This avoids dependence on preview iframe form submission.

## Range
- Choose Range in the custom habit form. Set an inclusive minimum and maximum, unit and positive quick increment. Equal or zero bounds are valid; reversed or negative bounds are rejected. Numeric precision is up to three decimals.
- Every day or specific days; weekly modes are not available for Range. Other types and weekly habits are unchanged.
- Enter the actual total by tapping the amount or use the plus/minus buttons. To remove an erroneous entry, tap the amount then Clear logged value. Explicit zero and an unlogged value are different.
- A logged total within the interval is shown as Within range today. Only closed days count toward streaks and Perfect Days. No unlogged day succeeds, even when minimum is zero. History allows correcting actual totals; backdated creation does not fabricate earlier values.
- Edit either boundary or the increment prospectively from tomorrow; units and type stay fixed to preserve history. Progress charts show both historical boundaries and exclude unlogged values from measured averages. CSV keeps the upper boundary in the existing target column and adds range_minimum. Missing range amounts are empty in CSV.
- Schema 6 backups support Range. Older supported backups import into schema 6. Do not import schema 6 backups into earlier versions; keep an original stable backup. There is no automatic access to stable data from the alpha.
- No changes to Apple Health, reminders, or native app integration.

## Automated checks
```sh
node --check beta/v013-alpha2/app.js
for t in frequencies library monthly setup travel range; do
  node beta/v013-alpha2/tests/$t.cjs
done
```
118 cases passed (99 inherited + 19 new) in each of Europe/Brussels, America/New_York and Pacific/Auckland. The old stable and v0.12 source hashes remain unchanged. Actual browser interaction and iPhone acceptance remain outstanding; the local Chromium executable was unavailable.

## Manual acceptance
1. Open the isolated alpha. Choose Get started, then Start without habits, or import a copy of an earlier JSON backup.
2. Add a custom Range habit called Reading time, with minimum 30, maximum 60, unit min, quick increment 5.
3. Ensure weekly frequency options disappear for Range, and a minimum greater than the maximum cannot be saved.
4. Enter totals of 29, 30, 45, 60 and 61. Check below/within/above states; today is not complete until midnight.
5. Enter zero and reload; ensure zero is retained. Clear the entry and reload; ensure the state is Not logged.
6. In History, verify a past day logged inside the range counts as completed. Change the minimum in Edit habit and verify past dates keep the previous interval.
7. Check Progress and JSON/CSV export. Import the JSON in this alpha to validate both bounds and logged amounts.
8. Test the iPhone experience before promoting the alpha to stable.

## Local preview
For desktop testing, the separately supplied standalone HTML embeds the same app and styles. Open it in your browser. The browser may isolate or restrict local file storage, so this is not an installed PWA and does not replace the stable app. The ZIP contains the actual GitHub deployment folder and tests, ready for publication.
