# Noirly Gym

A free, offline gym log for Android. No account, no ads, no analytics. The only thing that uses
the network is the optional Shed It program's exercise videos, in YouTube's own player.

Built with React Native 0.89 (CLI, New Architecture), TypeScript, SQLite (op-sqlite + Drizzle) and MMKV.

## Run it

```sh
npm install            # also regenerates the open-source license list
npm run android        # needs Android SDK 37 and a device or emulator
```

## Checks

```sh
npm run lint           # ESLint + missing-translation check
npm run typecheck      # tsc --noEmit
npm test               # Jest: domain logic, repositories on sql.js, components
npm run e2e            # Maestro flows in e2e/flows (needs a running app)
```

## Release builds

CI builds a release APK and a Play Store bundle on every run. Signing setup, the offline
permission check and the iOS to-do list are in [docs/release.md](docs/release.md).

## Useful scripts

| Script                     | What it does                                                            |
| -------------------------- | ----------------------------------------------------------------------- |
| `npm run db:generate`      | Create a migration after changing `src/db/schema.ts`                    |
| `npm run gen:assets`       | Rebuild the exercise image map after upgrading `@bryllim/workout-guide` |
| `npm run gen:licenses`     | Rebuild the Credits license list                                        |
| `npm run gen:floor-review` | Rebuild `docs/floor-review.md`                                          |

## Layout

- `src/config/app.ts` – app name and constants
- `src/db/` – schema, migrations, seeding and repositories (`src/db/repos/*`, the only code that touches SQL)
- `src/domain/` – pure logic: records, units, muscles, supersets, summaries
- `src/components/` – UI kit, body map, exercise art, charts
- `src/screens/` – Workout, Exercises, Progress and More
- `src/i18n/locales/en.json` – every UI string
- `docs/` – decisions, workout-guide notes, floor review

## Credits

Exercise illustrations: [Workout Guide](https://github.com/bryllim/workout-guide) by Bryl Lim, CC BY-SA 4.0, partly adapted from [Everkinetic](https://github.com/everkinetic/data) (CC BY-SA 4.0). Shown unmodified. Full notices are in the app under More → About → Credits.
