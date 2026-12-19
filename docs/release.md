# Releasing Noirly Gym (Android)

The app id is `com.noirly.gym`. Release builds keep only the `INTERNET` permission, for the Shed
It videos in YouTube's embed player; `ACCESS_NETWORK_STATE` is removed in the release variant
(`android/app/src/release/AndroidManifest.xml`). App code makes no network calls of its own.

## What CI builds

The `release` job in `.github/workflows/android.yml` runs on every pull request, on pushes to
`main` and on demand (Actions → Android → Run workflow). It builds, for all CPU architectures:

- `app-release.apk`: install directly on a phone.
- `app-release.aab`: upload to Google Play.

If the signing secrets below exist, both are signed and uploaded as the artifact
`noirly-gym-release`. If not, the job signs them with the React Native template's debug key and
uploads `noirly-gym-release-test-signed`. That APK installs on any phone for testing, but Play
won't accept the AAB. Android won't update an app signed with one key by an APK signed with
another, so uninstall the test-signed app before installing the first properly signed build.

After the build passes, the `publish` job puts both files on a GitHub release tagged
`v<version>-build.<run number>` (Releases on the repo page), named
`noirly-gym-<version>-build<run number>.apk` and `.aab`. Test-signed builds are marked as
prereleases. A build signed with the real key from a push to `main` is published as the latest
release. Pull requests from forks don't publish.

`versionCode` is the workflow run number, so each CI build can be uploaded to Play.
`versionName` comes from `version` in `package.json`.

## One-time signing setup

Keep the keystore and its passwords outside the repo (a password manager is a good place). If
you lose them you can't ship updates to the same Play listing unless you use Play App Signing,
where this key is only the upload key and Google can reset it.

1. Create the keystore (needs a JDK; pick your own passwords when asked):

   ```sh
   keytool -genkeypair -v -storetype PKCS12 \
     -keystore noirly-gym-release.keystore \
     -alias noirly-gym -keyalg RSA -keysize 4096 -validity 10000
   ```

2. Add four repository secrets with the GitHub CLI (or in Settings → Secrets and variables →
   Actions):

   ```sh
   base64 -w0 noirly-gym-release.keystore | gh secret set ANDROID_KEYSTORE_BASE64 -R aneesh-pissay/noirly-gym-app
   gh secret set ANDROID_KEYSTORE_PASSWORD -R aneesh-pissay/noirly-gym-app   # paste the store password
   gh secret set ANDROID_KEY_ALIAS -R aneesh-pissay/noirly-gym-app --body noirly-gym
   gh secret set ANDROID_KEY_PASSWORD -R aneesh-pissay/noirly-gym-app        # paste the key password
   ```

   On macOS use `base64 -i noirly-gym-release.keystore` instead of `base64 -w0`. A PKCS12
   keystore uses the same password for the store and the key.

3. Re-run the Android workflow. The release job then signs both files and checks the APK
   signature with `apksigner`.

## Building a release locally

```sh
export NOIRLY_GYM_KEYSTORE_FILE=/absolute/path/to/noirly-gym-release.keystore
export NOIRLY_GYM_KEYSTORE_PASSWORD=...
export NOIRLY_GYM_KEY_ALIAS=noirly-gym
export NOIRLY_GYM_KEY_PASSWORD=...
cd android && ./gradlew assembleRelease bundleRelease && cd ..
scripts/check-release-manifest.sh
```

Outputs land in `android/app/build/outputs/apk/release/` and `.../bundle/release/`. Without the
variables the build is signed with the debug key, for testing only.

## Offline check

`scripts/check-release-manifest.sh` reads the merged release manifest and fails if it contains
`android.permission.ACCESS_NETWORK_STATE` (`INTERNET` is allowed for the Shed It videos). When `aapt2` is
installed it also dumps the permissions from the built APK. CI runs it after every release
build. To check by hand:

```sh
$ANDROID_HOME/build-tools/<version>/aapt2 dump permissions android/app/build/outputs/apk/release/app-release.apk
```

## Before the first Play upload

- Set `version` in `package.json` (for example `1.0.0`).
- Turn on Play App Signing when you create the app in Play Console, and upload the AAB.
- R8 code shrinking is off (`enableProguardInReleaseBuilds = false`). Turning it on makes the app
  smaller but needs a full test pass, because some native libraries need keep rules.
- The launcher icon and splash screen are still the React Native template's (Phase 8 work).

## iOS (not set up yet)

The bundle id is `com.noirly.gym` and the display name is Noirly Gym. Before a TestFlight build:
run `pod install`, set a development team and signing in Xcode, add an app icon, and test the
notification and photo-library permissions on a device. The Xcode project and target are still
named `RepLog` internally.
