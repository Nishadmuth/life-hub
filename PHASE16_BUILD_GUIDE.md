# LIFE HUB V1.0 — Phase 16: Remote Android APK Build

This phase adds an optional GitHub Actions workflow to trigger the existing EAS Android preview APK profile from a browser. It does not itself create an APK. A successful workflow run and successful EAS build are required before an APK download is available.

## What was added
- `.github/workflows/android-preview.yml`: manually triggered GitHub Actions workflow.
- `PHASE16_BUILD_GUIDE.md`: setup and safety instructions.

## Required accounts and values
- A GitHub account and a repository containing the extracted project files (the contents of the `lifehub_p11` folder, not the ZIP file alone).
- An Expo account with an EAS project created for this app.
- An Expo access token stored in GitHub repository Actions secrets as `EXPO_TOKEN`.
- The EAS project ID, entered when manually running the workflow.

Never paste the Expo token, passwords, signing credentials, or private keys into ChatGPT, source files, or public repository files. Add the token only in GitHub repository Settings → Secrets and variables → Actions → New repository secret.

## Browser-based trigger
1. Create or open a GitHub repository that contains the extracted project files at its root. Do not upload only the ZIP as a single file.
2. In Expo, create/open the EAS project for the app and copy its project ID from the project settings. Confirm the account owns the intended project and that `com.lifehub.app` is the intended Android application ID.
3. Create an Expo access token from the Expo account's access-token settings.
4. In GitHub, open the repository → Settings → Secrets and variables → Actions → New repository secret. Name it `EXPO_TOKEN` and paste the token into the secret value field.
5. Open Actions → `LIFE HUB Android Preview APK` → Run workflow.
6. Enter the EAS project ID and start the workflow.
7. Wait for both GitHub Actions and EAS to report success. Open the EAS build link in the workflow logs and download the generated APK from the EAS build page.

## Important limitations
- GitHub Actions runs the build remotely; this does not mean the APK can be installed on an iPhone. APK files are Android-only.
- An iOS build is separate and requires Apple signing/distribution setup.
- GitHub account/repository setup, Expo project creation, token creation, and device installation have not been performed by this source package.
- The workflow runs `npm ci` and `npm run typecheck` before starting EAS. It may fail if the lockfile is absent or the project has dependency/type errors. This phase does not claim those checks have passed.
- The workflow uses GitHub-hosted actions and `npx eas-cli@latest`; review action versions and Expo's current guidance before production use.
- No APK, AAB, or iOS binary is included in this ZIP.

## Existing app identity retained
- Expo slug: `life-hub`
- Android package: `com.lifehub.app`
- iOS bundle identifier: `com.lifehub.app`
- Version: `1.0.0`

Do not change these identifiers without checking the intended Expo/store project first.

## Security and release checks
The current app PIN is an access gate, not encryption for AsyncStorage or exported backups. Do not store passport, Emirates ID, banking, or similarly sensitive records in this prototype. Before real use, complete dependency/type checks, Expo diagnostics, device testing, notification tests, seven-language/RTL checks, backup/restore tests, and a privacy/security review.
