# Habit Tracker iOS — v1.0 Alpha 1

Native SwiftUI proof of concept; development branch `native-ios-alpha1`. The PWA v0.13.0 Stable remains unchanged on main/development.

## Initial scope
- Today view with daily yes/no habits, Morning/General/Evening categories, completion toggle and local persistence.
- Basic History and Progress; system light/dark appearance.
- Separate local test schema (not compatible with PWA backups yet). Do not use the Alpha as the only copy of real habit history.
- Provisional iPhone deployment target iOS 17 and bundle ID `be.yannismeets.habittracker.alpha`.
- HealthKit, other habit types, schedules, streaks, reviews, backup import, notifications and App Store distribution remain later milestones. No Apple account, credentials, signing certificates or secrets are required by the CI workflow.

## Build
The public GitHub repository uses a standard macOS runner. On a Mac, run `bash native/scripts/prepare-icon.sh` first and open `native/HabitTracker.xcodeproj`. For the remote build, the workflow **Native iOS Alpha 1 (unsigned)** compiles Foundation tests, builds the simulator target, builds an arm64 device app with signing disabled, and packages it in an unsigned IPA artifact.

This is not a signed/installed or App Store-ready app. Download the artifact ZIP from the matching GitHub Actions run and extract the IPA. A third-party personal-device installation tool such as AltStore Classic can attempt to sign it using your own Apple Account locally; installation, seven-day refresh, data persistence through re-signing and future HealthKit entitlements must be tested on a real iPhone. No login details or signing material should ever be committed or shared in chat.

## Acceptance
1. CI tests, simulator compilation and device compilation pass.
2. Unsigned IPA contains an arm64 iPhoneOS binary with an Info.plist.
3. On a test iPhone, sign/install using the user's own personal developer account; create, toggle and reopen a disposable habit.
4. Verify data after app refresh. Keep stable PWA in use until full parity and PWA backup import are available.
