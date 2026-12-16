# Habit Tracker v0.10 Alpha 1 — Monthly reviews

Test the new version at `/beta/v010-alpha1/`. It uses its own local storage key, `habit-tracker-beta-v0.10`. Stable v0.9.0 is unchanged. The Alpha starts with demo habits; import a copy of a stable JSON backup for realistic history if desired.

Open Progress → Monthly review. Select the month using the arrows. Reviews are calculated from the existing history and do not write data or introduce a new schema.

- Daily consistency, daily completions, Perfect Days and weekly goals met.
- Compare the current month to the same elapsed calendar days of the previous month (capped to its end), or compare two completed months in full. Only available tracking history contributes.
- All statistics exclude today and future dates. Daily and specific-day habits are separate from weekly goals.
- Closed weekly goals are assigned to the month of the last scheduled day; cross-month weeks count only once.
- Daily calendar shows completion intensity; select a past date to open History.
- Habit breakdown shows completion counts and rates; daily highlights require at least three scheduled days. Protected misses are shown separately and do not count as successes.
- No changes to Apple Health, reminders, habit types or data schema.

## Acceptance checks
1. Progress → Monthly review: verify the current month, date range and four metrics.
2. Select a previous month (requires history extending into that month) and return using the arrows.
3. Compare daily consistency with Progress/History. Make a correction on a past day; return to the review and check the new score.
4. Check a weekly goal that closed in the current month. An in-progress week must not count yet.
5. Check calendar colors and date navigation, including future dates disabled.
6. Verify highlights, empty month, and no-history comparison. Check light/dark mode at phone width if available.
7. Reload and verify stable data remains separate. No migration needed for v0.9 schema 5.

## Automated checks
```sh
node --check beta/v010-alpha1/app.js
node beta/v010-alpha1/tests/frequencies.cjs
node beta/v010-alpha1/tests/library.cjs
node beta/v010-alpha1/tests/monthly.cjs
```

40 frequency cases, 28 library cases and 17 monthly cases. Physical iPhone testing is still needed.
