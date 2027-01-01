# Habit Tracker v0.15.0 Stable

Promoted from the user-tested v0.15 Alpha 1 (revision 3).

## Changes
- Preserve the visible habit-card position when a range or avoidance habit is updated.
- Slide the range value or enter it directly. Number-field arrows use whole-unit increments; manually entered decimal values and custom quick increments remain supported.
- Start, pause, resume, finish or discard a focus timer for duration habits and range habits measured in minutes or hours. Finished focus time is added to the habit total. Sessions do not claim to block other apps or prevent phone use.

## Upgrade
The stable URL, manifest, icon and storage key (`habit-tracker-v0.1`) remain unchanged. Version 1–7 data is validated and upgraded to schema 8; the pre-upgrade raw snapshot is preserved at `habit-tracker-v0.1-pre-v0.15`. Existing earlier backups remain available. Alpha test data stays separate and is not imported automatically. Older app versions may not read schema 8; preserve a pre-upgrade JSON backup if rollback is needed. The service worker updates cached assets without clearing localStorage.

## Verification
Run `node tests/release.cjs`, `node tests/wake.cjs`, and `node tests/focus-range.cjs`. Physical-device validation of the Stable build is still recommended: open online, confirm v0.15.0 Stable in Settings, check pre-existing history, and test the range and timer controls.
