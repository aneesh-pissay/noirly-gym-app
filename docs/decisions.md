# Decisions

Choices made while building the MVP (Phases 0–4), with the reason for each.

## Stack and libraries

- **React Native 0.89 CLI, bare, TypeScript, New Architecture, Hermes.** As specified. Android first; iOS builds are not set up or tested.
- **SQLite through op-sqlite 19 + Drizzle ORM (sqlite-proxy driver).** Drizzle's own `drizzle-orm/op-sqlite` driver calls op-sqlite methods that no longer exist in op-sqlite 19 (`executeAsync`, `executeRawAsync`, sync `rows._array`) and silently returns no rows. The app wraps op-sqlite in a small `SqlExecutor` (`src/db/opsqliteExecutor.ts`) and hands it to Drizzle's `sqlite-proxy` driver. The same interface runs on sql.js in Jest, so repository tests use real SQL.
- **Migrations:** generated with `drizzle-kit generate` (`driver: 'expo'` output, SQL inlined by `babel-plugin-inline-import`) and applied by a small migrator that records applied files in `__app_migrations`.
- **Notifications: `react-native-notify-kit` (Apache-2.0) instead of `@notifee/react-native`.** Notifee was archived in April 2026 and its last release is from December 2024. notify-kit is a maintained fork with the same API. Its README lists builds verified up to React Native 0.88.1, so 0.89 is not yet confirmed by its authors; the debug APK build in CI is the check.
- **Rest alerts** use an exact alarm when the phone allows it and an inexact "allow while idle" alarm otherwise (Android 14+ makes exact alarms opt-in). Settings has a "Check rest alerts" button that asks for both permissions.
- **MMKV v4** (`createMMKV`, Nitro modules) for settings, the catalog version flag and the running rest timer. It ships its own Jest mock.
- **No gesture-handler or reanimated.** Nothing in Phases 0–4 needs them, so they were left out to keep the native surface small. Reordering uses up/down buttons, which are also easier with a screen reader.
- **Charts: react-native-gifted-charts** (MIT) on react-native-svg. Each chart also has a spoken summary (first, latest and best value).
- **Forms: react-hook-form + zod 4** for the custom exercise form; other forms are small enough for local state.

## Data model

- **Extra `session_exercises` table.** The spec's `set_logs` table has no place for per-workout exercise order, rest time, rep target or superset grouping. `session_exercises` holds those slots; each set row points at its slot.
- **Planned sets.** When a workout starts, every set is created up front with `completed_at = null`, pre-filled from the last time the exercise was done. Ticking a set stamps `completed_at`. Finishing a workout deletes unticked sets and empty slots.
- **IDs** are text (time + counter + random). Catalog exercises use `wg:<workout-guide id>`; custom ones use `custom:<id>`. Weights are always stored in kg; the unit setting only changes display and input.
- **Crash safety.** The workout lives in SQLite from the first tap and the rest timer's end time is in MMKV, so an app kill loses nothing. The Workout tab shows a resume card for any unfinished workout.

## Records (PRs)

- **e1RM** uses Epley: `w × (1 + reps / 30)`, and exactly `w` for a single rep.
- **Rep records** count when the weight beats the best weight lifted for **at least** that many reps. So 20 kg × 9 after 20 kg × 10 is not a record, but 26 kg × 1 after 20 kg × 12 is.
- Warm-up sets and sets with no weight or reps never count.
- Editing or deleting a past set re-scores records for that exercise in time order.

## Catalog and muscles

- **18 muscle regions** (`src/domain/muscles.ts`). Broad workout-guide labels map to several regions; `Mobility` and `Cardio` map to none. See `docs/workout-guide-notes.md`.
- **Volume credit:** a working set gives 1 set to each primary region and 0.5 to each secondary region.
- **Floor and bench flags** come from `src/data/exercise-overrides.ts` (about 55 hand-checked exercises, mostly dumbbell and bench work) and then name rules in `src/domain/classify.ts`. Cases the rules can't settle are listed in `docs/floor-review.md`, which a test keeps current.
- **"My gym"** shows an exercise only when **all** of its equipment is in the preset (default: Dumbbell + Bench) and, if "hide floor" is on, it isn't a floor exercise. Because workout-guide gives each exercise one equipment value, bodyweight moves are hidden by the default preset. That is a judgment call; see open questions in the PR.
- **Catalog seeding** inserts only exercises that are missing and records `catalog.version` in MMKV, so it is idempotent and safe to rerun after a package upgrade.
- **Exercise images** are loaded with a generated static `require` map (`src/data/wg-assets.generated.ts`) because Metro needs literal paths. They are shown unmodified on a dark `#1F231C` card in both themes. The spec asked for a light `#F4F4F2` card, but all 906 frames are white strokes on a transparent background, which disappear on a light card.

## UI

- **Theme:** dark by default, light and "match phone" in Settings. Tokens in `src/theme/tokens.ts`; accent `#C6F432`. In light mode accent-coloured text uses a darker green (`#4D6B00`) so it stays readable.
- **Tap targets** are at least 48 dp; text scales with the system font size (capped at 1.8× in dense rows).
- **Strings:** every UI string goes through `t()`; `scripts/check-i18n.mjs` (run by `npm run lint`) fails on a missing English key. Legal attribution text on the Credits screen is kept verbatim in `src/data/credits.ts` and is not translated.
- **The body map** is an original drawing (`src/components/bodymap/shapes.ts`), front and back, built from mirrored polygons.

## Licenses and offline

- **Credits** lists the workout-guide and Everkinetic attribution plus every runtime package, generated by `scripts/gen-licenses.mjs` from the dependency tree in `package.json` on every install. It includes each package's license text and fails the install if a GPL-family license appears.
- **Offline:** ESLint forbids `fetch`, `XMLHttpRequest`, `WebSocket` and `EventSource` in app code. Logging needs no network. Since the Shed It videos (below) the release build keeps `INTERNET` for YouTube's embed player only; it still removes `ACCESS_NETWORK_STATE`.
- **Signing:** release builds read `NOIRLY_GYM_KEYSTORE_FILE`, `NOIRLY_GYM_KEYSTORE_PASSWORD`, `NOIRLY_GYM_KEY_ALIAS` and `NOIRLY_GYM_KEY_PASSWORD`; without them the release APK and AAB are signed with the template's debug key, so they install for testing but Play rejects them. No keystore is committed. See `docs/release.md`.
- **Name and ids:** the app is called Noirly Gym (renamed from the working name RepLog before any release). Android `applicationId`/`namespace` and the iOS bundle id are `com.noirly.gym`. The iOS Xcode project and target are still named `RepLog` internally; renaming them is left for the iOS release work.

## Design: Noirly gold system (Dec 2026)

The app follows the Noirly design system used by Noirly Tutor and `@noirly-dev/ui`, with the
UI/UX Pro Max skill's mobile rules (dark OLED-friendly surfaces, 48dp targets, 4.5:1 contrast,
SVG icons, tabular figures, accessible chart text) as the checklist.

- **Colour:** one graphite ramp (`#141415` page, `#19191B` card, `#232325` raised, `#2B2B2E`
  track) and the gold palette (`#FFE66D` on dark, `#7A5E00` on light). Gold marks where you are:
  the one primary button per view, the current exercise in a live session, the selected history
  day, the rest timer's progress and the active tab's 16×2 "chalk mark". Completed sets, selected
  chips and selected exercises are neutral (text-coloured fill or raised surface with a check).
- **Type:** Fraunces 72pt (page titles, stat figures), Hanken Grotesk (everything read or
  pressed), JetBrains Mono (weights, reps, clocks, meta). Static Regular and Medium faces only,
  bundled from Google Fonts under the SIL Open Font License 1.1 (`assets/fonts`, licence texts
  alongside and listed on the Credits screen). The `@noirly-dev/ui-native` package is published
  to GitHub Packages behind auth, so its tokens are ported here instead of added as a dependency.
- **Shape:** buttons and inputs 10dp radius, chips 8dp, cards 16dp, hairline borders, no
  shadows or gradients; pressed states change the surface and scale buttons to 0.98.
- **Art card:** workout-guide art is still shown unmodified on a fixed dark card (`#1C1C1E`),
  now matched to the graphite ramp.
- **Launcher icon:** a Fraunces "N" on graphite with a gold chalk mark (preview in
  `docs/icon-preview.png`).

## No built-in defaults (Dec 2026)

At Aneesh's request the app ships with no starter routines and with My gym off. Earlier builds
seeded Push, Pull, Legs and Full Body on first launch and turned My gym on (dumbbell and bench
only, no floor work), which hid most of the library. On upgrade the app deletes routines still
marked as starters once (past sessions keep their history) and drops the old My gym preset if it
was never changed. My gym stays available in Settings for anyone who wants it.

## Exercise filters

Search and Add exercise share one Filters panel: multi-select muscle groups (chest, back,
shoulders, biceps, triceps, forearms, core, glutes, quads, hamstrings, calves, adductors; each
maps to body-map regions, and the body map is still there for finer picks) and multi-select
equipment, common gym equipment first. Within muscle or equipment any selection matches; across
the two, both must match. Active filters show as removable chips when the panel is closed.

## Exercise list from Aneesh's sheet (Dec 2026)

The built-in library is the 299 exercises in Aneesh's dumbbell sheet (118 dumbbell only, 181
dumbbell and bench), kept in `src/data/exercise-list.json` with the sheet's name, setup and
target muscle. Nothing else from workout-guide is in the library.

- **Art:** 45 rows are clearly the same movement as a workout-guide exercise and link to its
  frames (`art` in the JSON, 33 distinct animations). The other rows show the placeholder card,
  and a photo or video can still be attached on the exercise page. Only linked frames are bundled
  now (`npm run gen:assets` reads the list), which also makes the APK much smaller.
- **Muscles:** primary muscles come from the sheet's target column, with deltoid work split into
  front, side or rear by the name; helper muscles are guessed from the movement (presses, rows,
  curls, squats) plus the linked workout-guide entry.
- **Equipment:** "Dumbbell only" rows are tagged Dumbbell; "Dumbbell + bench" rows are tagged
  Dumbbell and Bench, so the Bench filter finds them.
- **Upgrade:** catalog version 2 adds the list, refreshes built-in rows and removes built-in
  exercises that are no longer listed. One a routine or a logged workout uses is archived instead,
  so history keeps its name. The first list row linked to a workout-guide exercise keeps that
  exercise's database id (for example Dumbbell Lateral Raise keeps Lateral Raise's history).

## Sets, reps and rest

Routines store one rep count per exercise instead of a from–to range (the `rep_min` and `rep_max`
columns both hold it; older ranges keep their lower number). The routine editor has a "Same sets,
reps and rest for every exercise" switch: while it's on, one set of steppers sets all exercises,
including ones added later. Settings has default sets, reps and rest that new exercises in
routines and workouts start with (3 × 10, 90 s).

## Figure drawings and how-to steps

- **Pictures:** the 254 list exercises without workout-guide frames now show Noirly Gym's own
  figure drawing (`src/domain/figure`). It is original line art made for this app: a jointed
  figure posed from a movement plan read from the exercise name (pattern, position, one or two
  arms, grip), drawn as three SVG frames (start, middle, end) and animated 1 → 2 → 3 → 2 like the
  workout-guide frames. With reduced motion it shows the end of the movement. Custom exercises
  keep the plain placeholder. Clean-room: nothing was taken from any other gym app's source,
  strings, translations, assets or UI, and the workout-guide images are untouched.
- **Steps:** every list exercise has three to six how-to steps written from the same plan (setup,
  how to hold the weight, the movement, a form cue), worded for one arm where the exercise is
  one-arm. They fill the "How to do it" section on the exercise page.
- **Upgrade:** catalog version 3 writes the steps into built-in rows.

## Shed It videos

- **What:** cult.fit's free Shed It program, weeks 1 and 2, is in `src/data/shed-it.ts`: every
  day, its blocks, the timing (30 s on, 15 s off circuits; Tabata blocks; one 20 s on, 10 s off
  circuit on week 2 day 6) and each exercise. The Workout tab has a "Programs" card that opens it:
  program → day → video, with Previous and Next through the day's videos.
- **Videos:** each exercise points to a single-exercise tutorial on cult.fit's official YouTube
  channel (`@cult.official`) when it has one (`source: 'cult'`). Otherwise it points to another
  YouTube channel's video whose title names the same exercise (`source: 'youtube'`). Only exact
  matches are linked, never the closest one: `video: null` marks the 7 exercises with no exact
  video (shown as "No exact video found"). The Shed It sessions themselves aren't on YouTube.
- **Player:** Noirly Gym's own native view, `NoirlyYouTubeView`, with no third-party video or
  YouTube library: a plain Android `WebView` (`android/.../gym/video/`, registered by hand in
  `MainApplication`) and an iOS `WKWebView` (`ios/RepLog/NoirlyYouTubeView.swift` plus an
  Objective-C view manager). Both load YouTube's official embed player (`youtube-nocookie.com`)
  inline, with the app id as the page origin as YouTube asks of in-app embeds. The app never
  fetches or decodes the video stream itself, which YouTube's terms forbid. Taps that would leave
  the player (the YouTube logo, the title) open in the YouTube app or the browser. JavaScript uses
  it through `requireNativeComponent`, which the New Architecture's interop layer supports.
- **Auto-rotate:** turning the phone sideways on the video screen shows the player full screen,
  with the header and status bar hidden. Only styles change, so the video keeps playing. On
  Android, YouTube's full-screen button also turns the screen to landscape (following the sensor)
  and hides the system bars, and restores both on exit.
- **Network:** the release build keeps the `INTERNET` permission for this, and
  `scripts/check-release-manifest.sh` now only fails on `ACCESS_NETWORK_STATE`. App code still
  makes no network calls; the ESLint rule is unchanged.
