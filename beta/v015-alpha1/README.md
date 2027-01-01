# Habit Tracker v0.15 Alpha 1

## Changes
- Range increment/decrement, entering/clearing amounts, range drag and avoidance slip/undo retain the edited card's viewport position across rerenders.
- Range slider: drag the circular thumb to adjust a logged value, with the allowed band always visible. The slider follows the quick increment while allowing both exact range boundaries; it previews during the drag and saves when released. The exact amount dialog is still available, including unlogged vs. explicitly zero values. Range success is still evaluated at midnight.
- Focus timer: automatically available on Duration and Range habits with a time unit (min, h, s and common equivalents). Tap Start timer, Pause/Resume, and Finish & log. Hiding or locking the screen does not stop elapsed time; an active session persists across reloads. A session is limited to one at a time and stops counting at the local midnight of its start day. Finish adds whole minutes for Duration or a rounded time-unit total for Range, to that day's previous logged total. Discard requires confirmation; no device/app blocking is attempted.

## Data protection
This beta uses a separate storage key (`habit-tracker-v015-alpha1`). It copies Stable data on first launch if accessible, then upgrades the copy to schema 8. Stable stays unchanged. Import a Stable backup if necessary; do not import a beta backup into older Stable. No service worker changes.

## Tests
Run `node beta/v015-alpha1/tests/focus-range.cjs` for timer, range slider and storage checks, including date rollover and a simulated screen rerender. Run `node beta/v015-alpha1/tests/parity.cjs` (Git checkout with baseline commit, or set `BASELINE_APP`) for preservation of 730 days and existing wake-up history. Physical Safari/iPhone touch behavior still needs verification. Test plus/minus around both range borders, Log slip/Undo, drag the range marker, timer pause/resume, screen lock and reload, and confirm the logged time.
