# Habit Tracker v0.14.0 Stable

## Wake up before…

- New unique habit in Habit Library > Health.
- Set an individual wake-up deadline and scheduled days. Walk 30 estimated steps with the phone in hand, keeping the challenge screen open.
- Complete the walk strictly before the chosen deadline. The verification time is saved and counts toward streaks and Perfect Days. No manual or retrospective completion.
- Deadline and scheduled-day changes apply from tomorrow, preserving earlier records.
- Motion permission is requested after tapping Start walk. Motion unavailable, denied permissions, hidden page or expired deadline never count as a successful verification.

The PWA estimates steps from the phone's motion sensor, not Apple Health or a system pedometer. Detection on a physical iPhone has not yet been validated; the feature remains subject to device testing.

## Upgrade and rollback

The stable URL, manifest, app icon and localStorage key are unchanged. Existing schema 1–6 data is validated and upgraded to schema 7. A pre-upgrade raw copy is retained at habit-tracker-v0.1-pre-v0.14. Older migration backups are retained. The isolated v0.14 Alpha 1 data is not automatically imported into Stable. Backups exported from v0.14 cannot be imported into older Stable versions, so retain an older backup for rollback. The service worker updates its asset cache and version; do not uninstall or clear site data when updating. Export a JSON backup for independent protection.

## Verification

Run the regression tests with `node tests/release.cjs` and the wake-up tests with `node tests/wake.cjs`. Physical iPhone test: launch the installed PWA online, confirm v0.14.0 Stable in Settings, choose a deadline in the near future, grant motion access and walk; confirm verification persists after reopening and no completion can be added after the deadline.
