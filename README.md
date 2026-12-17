# LIFE HUB V1.0 — Phase 15: Cloud Build Handoff

Phase 15 prepares repeatable EAS build commands and a handoff checklist. It does **not** claim that a cloud build has run or that an APK has been generated.

## Added
- NPM scripts for EAS configuration, Android preview APK, Android production AAB, and iOS development build.
- `.easignore` to keep local dependencies, generated folders, and environment files out of EAS uploads.
- This cloud-build handoff guide.

## Project identity retained
- Expo slug: `life-hub`
- Android package: `com.lifehub.app`
- iOS bundle identifier: `com.lifehub.app`
- App version: `1.0.0`

The identifiers are retained from the existing app configuration. They must be checked in the Expo account and stores before public release. Do not change them casually because app identity is tied to updates and installation.

## What is still required
An Expo account and an authenticated EAS session are required to create/link the cloud project and start a build. The account owner must complete login and approve any requested signing credentials. No account credentials or signing keys are included in this source ZIP.

## Build sequence (computer or supported cloud terminal)
1. Extract the ZIP.
2. Install Node.js LTS.
3. Open a terminal in the `lifehub_p11` project folder.
4. Run `npm install`.
5. Run `npm run doctor`.
6. Run `npm run typecheck`.
7. Install EAS CLI: `npm install --global eas-cli`.
8. Authenticate: `eas login`.
9. Link/create EAS project: `npm run eas:configure`.
10. Build Android test APK: `npm run build:android:preview`.
11. Download the APK from the EAS build page after the build succeeds.
12. For iOS, configure Apple Developer signing and use an iOS build profile appropriate to the intended distribution.

## iPhone-only limitation
The normal EAS CLI workflow requires a terminal environment. An iPhone alone cannot run the standard Node.js/EAS CLI commands in this package. A computer or supported hosted development environment is needed for the initial project linking and build trigger. Once an Android APK exists, it installs only on Android; it cannot be installed on iPhone.

## Release acceptance checklist
- Confirm Expo project is linked to the intended owner/account.
- Confirm Android package and iOS bundle identifier are available and controlled by the publisher.
- Complete `expo-doctor` and TypeScript checks with installed dependencies.
- Build and install an Android preview APK.
- Create a separate iOS build with valid Apple signing credentials.
- Test seven languages, Arabic/Urdu RTL, navigation, persistence, document validation, reminders/notifications, PIN, backup/restore, and small-screen layout.
- Review security and privacy before storing real identity or financial records.

## Security note
The current PIN is an app access gate, not encryption for AsyncStorage or exported backups. Do not use this prototype to store passport, Emirates ID, banking, or other highly sensitive records. A formal security/privacy review and physical-device testing remain outstanding.

## Current status
- Phase 15 EAS command handoff: prepared.
- EAS account login/project linking: not performed.
- Android APK / iOS build: not generated.
- Dependency installation, full type-check, Expo diagnostics, and physical-device tests: pending.
