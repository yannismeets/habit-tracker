# Habit Tracker v0.8 Alpha 3 — Flexible Frequencies

Isolated test build at `/beta/v08-alpha1/`. The stable app and its service worker are unchanged; the test uses its own localStorage key (`habit-tracker-beta-v0.8`). Import a JSON backup from v0.7 only if you wish to test with a copy of your own data. Do **not** import Alpha schema-v5 backups into v0.7.

## Frequency rules
- Every day and specific weekdays: identical daily streak, Perfect Day, reminder, and daily-statistic rules to v0.7.
- Days per week: select 1–7 distinct days of completion, from Monday through Sunday. A positive measured habit contributes one successful day when its daily target is reached, never multiple repetitions on one day.
- Times per week: select 1–99 repetitions, using +1 / −1 on Today or History. Multiple repetitions on one day count separately. Available for Boolean habits; the full target applies even to partial weeks. Alpha 1 data is migrated in place.
- Weekly streaks count successful weeks. The incomplete current week does not break the streak. A completed current week counts immediately.
- A missed closed week can consume a failsafe (if enabled, there is an existing streak, and cooldown and never-miss-twice rules allow it). Protection preserves the streak, not completion. Weekly habits never affect daily Perfect Days, daily consistency or daily reminders.
- For a partial first or final week, the target is capped by eligible calendar days. Archived records remain accessible from History.
- Daily/specific-day changes apply tomorrow. Weekly target changes and switches between Days per week and Times per week take effect next Monday; historical weeks keep their original mode. Switching between daily and weekly streak units requires a new habit; archive the existing one to preserve its history.
- Weekly frequency is available for Boolean, Count, Quantity and Duration, not connected Apple Health, Avoidance or Limit. Apple Health behavior is unchanged.
- Weekly attainment statistics use closed weeks whose closing date falls in the selected period. The current week is displayed separately. Weekly history is editable by opening a day in History. CSV identifies the configured weekly goal and whether the daily entries are days or repetitions.

## Form layout
- Frequency is the first field. Category appears only for Every day and Specific days. Weekly habits display without a category; the saved schema remains compatible with Alpha 2. The Weekly habits section is not rendered when no weekly habits are active for the selected date.

## Practical acceptance (use only test data)
1. Open the isolated Alpha URL; verify the banner and Settings version. The stable app remains unchanged.
2. Start fresh. Add a daily habit, complete it, and verify Perfect Day behavior.
3. Add a specific-days habit for selected weekdays. Verify it only appears on scheduled days; check History.
4. Add a Boolean weekly habit (3 days/week). Check it today, confirm 1/3 and that the daily count did not change. Add a second Boolean habit with Times per week (3 times/week); press +1 three times today, verify 3/3 and a 1-week streak, then −1 and verify 2/3.
5. Create a weekly habit with a start date at least one week ago. Complete three distinct days in one previous week via History. Verify the weekly streak/goal and undo one completion; confirm recalculation.
6. Edit weekly target and verify the current week is unchanged; target changes next Monday.
7. Open Progress and tap a weekly habit: verify weekly results/records distinct from the daily stats.
8. Export Alpha JSON, reset Alpha, restore it, and verify frequencies and check-ins. Optionally import a *copy* of a stable v0.7 backup; stable data must remain unchanged.

## Automated checks
From the repository root:
```sh
node --check beta/v08-alpha1/app.js
node beta/v08-alpha1/tests/frequencies.cjs
node beta/v08-alpha1/tests/regression.cjs
```
40 frequency cases plus a 730-day all-type v0.7 regression comparison passed. Regression test reads the pinned v0.7.0 Git commit; set BASELINE_APP to an exported v0.7.0 app.js when running outside a Git checkout. Physical iPhone interaction is not validated by these Node VM checks.
