# Noirly Gym

Home workouts with adjustable dumbbells and one adjustable bench, at three levels: beginner,
intermediate and advanced. Each exercise is shown by a 3D man as a short video loop. No account, no
ads, no analytics. It works offline and only uses the internet to update itself from this repo's
releases.

Built with React Native 0.89 (CLI, New Architecture) and TypeScript.

## Run it

```sh
npm install
npm run android        # needs Android SDK 37 and a device or emulator
```

## Checks

```sh
npm run lint           # ESLint and Prettier
npm run typecheck      # tsc --noEmit
npm test               # Jest: exercise data, workout steps, main flows
```

## Release builds

CI builds a release APK and a Play Store bundle on every run. Signing setup, app updates,
the permission check and the iOS to-do list are in [docs/release.md](docs/release.md).

## Layout

- `MOBILE-DESIGN.md`: the design rules. Read it before changing a screen.
- `src/data/`: exercises, workouts, levels, videos and the workout steps
- `src/screens/`: Level, Home, Question, Calendar, Day, PlanSettings, Workout, Exercise,
  Exercises, Player
- `src/components/`, `src/theme/`: the UI kit and its tokens
- `src/storage/`: the chosen level, the plan and the finished workouts, saved on the phone

To add a video, put `<exercise id>-dark.mp4`, `-light.mp4` and `-still.webp` in `src/assets/exercises/` and
list the id in `src/data/videos.ts`. If you replace a video under the same name, Gradle keeps the old one until you run
`./gradlew :app:createBundleReleaseJsAndAssets --rerun assembleRelease`.
