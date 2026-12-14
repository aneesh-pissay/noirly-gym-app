# @bryllim/workout-guide notes

Read from the installed package (`@bryllim/workout-guide@1.0.0`): its `dist/index.d.ts`, `package.json`, `README.md`, `LICENSES.md`, `LICENSE`, `LICENSE-ASSETS` and `ATTRIBUTION.md`, plus the `exercises` export itself. Counts below were computed from that export.

## Licenses

- Code and docs: MIT, © 2026 Bryl Lim.
- Artwork (`assets/`): CC BY-SA 4.0, © 2026 Bryl Lim. 76 first-pose frames are adaptations of Everkinetic artwork (CC BY-SA 4.0), rasterized on a transparent 512 × 512 canvas and recolored for monochrome display.
- `package.json` declares `"license": "SEE LICENSE IN LICENSES.md"`.
- Noirly Gym shows the frames unmodified on a dark `#1F231C` card (every frame is white line art on a transparent background, so a light card hides it) and credits them on About → Credits (`src/data/credits.ts`).

## API

```ts
declare const exercises: Exercise[]; // 302 entries
declare function getExercise(idOrSlug: string): Exercise | null;
declare function searchExercises(query?: string, filters?: ExerciseSearchFilters): Exercise[];
declare function normalizeSearchText(value: string): string;
declare function getAssetUrl(
  idOrSlug: string,
  frameIndex: 1 | 2 | 3,
  options?: { baseUrl?: string; version?: string },
): string | null; // a CDN URL; Noirly Gym never uses it (offline)

type ExerciseSearchFilters = {
  equipment?: string | readonly string[];
  primaryMuscle?: string | readonly string[];
  exerciseType?: ExerciseType | readonly ExerciseType[];
  isStretch?: boolean;
};
```

## Exercise shape

```ts
type ExerciseType =
  | 'weight_reps'
  | 'bodyweight_reps'
  | 'duration'
  | 'distance_duration'
  | 'assisted_bodyweight';

type Exercise = {
  id: string; // e.g. "exercise-dumbbell-bench-press"
  slug: string; // e.g. "dumbbell-bench-press"
  name: string;
  exerciseType: ExerciseType;
  equipment: string; // a single value, see the table below
  primaryMuscle: string;
  secondaryMuscles: string[];
  isStretch: boolean;
  frames: [ExerciseFrame, ExerciseFrame, ExerciseFrame];
  attribution: ExerciseAttribution;
};

type ExerciseFrame = {
  index: 1 | 2 | 3;
  path: string; // "assets/<slug>/frame-<n>.png", relative to the package root
  width: 512;
  height: 512;
  format: 'png';
  attribution: ExerciseAttribution; // has `source` (Everkinetic) on adapted frames
};
```

There are no written instructions or cues in the package. Noirly Gym shows "No written steps yet" for catalog exercises; custom exercises can have their own steps.

## Loading the images in React Native

The README does not describe React Native use (it points to an external integration guide, which I did not open, since the app must work from the package alone). The package's `exports` map includes `"./assets/*": "./assets/*"`, so Metro can resolve each PNG with a static `require`:

```ts
require('@bryllim/workout-guide/assets/dumbbell-bench-press/frame-1.png');
```

Metro needs static `require` strings, so `scripts/gen-wg-assets.mjs` writes `src/data/wg-assets.generated.ts`, a map from slug to the three required frames. Only the slugs that `src/data/exercise-list.json` links to are included. Run `npm run gen:assets` after upgrading the package or changing the list.

## Values and counts

### equipment (17 values)

| Value           | Exercises |
| --------------- | --------: |
| Bodyweight      |       111 |
| Dumbbell        |        45 |
| Machine         |        35 |
| Barbell         |        29 |
| Cable           |        26 |
| Resistance Band |        19 |
| Cardio          |        13 |
| Pull-up Bar     |         7 |
| Towel           |         3 |
| Wall            |         3 |
| Box             |         2 |
| Doorway         |         2 |
| Kettlebell      |         2 |
| Plate           |         2 |
| Bench           |         1 |
| Chair           |         1 |
| Stability Ball  |         1 |

### primaryMuscle (20 values)

| Value           | Exercises |
| --------------- | --------: |
| Core            |        45 |
| Glutes          |        38 |
| Quads           |        35 |
| Chest           |        26 |
| Shoulders       |        22 |
| Back            |        19 |
| Triceps         |        17 |
| Hamstrings      |        16 |
| Lats            |        15 |
| Legs            |        14 |
| Biceps          |        13 |
| Calves          |         9 |
| Upper Back      |         9 |
| Forearms        |         5 |
| Mobility        |         4 |
| Posterior Chain |         4 |
| Rear Delts      |         4 |
| Lower Back      |         3 |
| Adductors       |         2 |
| Hips            |         2 |

### secondaryMuscles (22 values, counted per exercise)

| Value      | Exercises |
| ---------- | --------: |
| Core       |        96 |
| Shoulders  |        80 |
| Glutes     |        63 |
| Hamstrings |        50 |
| Triceps    |        35 |
| Biceps     |        28 |
| Cardio     |        26 |
| Quads      |        24 |
| Chest      |        22 |
| Upper Back |        22 |
| Forearms   |        17 |
| Rear Delts |        14 |
| Calves     |        12 |
| Lower Back |        10 |
| Mobility   |        10 |
| Legs       |         8 |
| Grip       |         5 |
| Lats       |         5 |
| Back       |         4 |
| Hips       |         4 |
| Adductors  |         3 |
| Groin      |         1 |

### exerciseType

| Value               | Exercises |
| ------------------- | --------: |
| weight_reps         |       136 |
| bodyweight_reps     |       114 |
| duration            |        39 |
| distance_duration   |        10 |
| assisted_bodyweight |         3 |

isStretch true: 14. Exercises with an Everkinetic-derived frame: 76.

## Mapping to Noirly Gym's muscle regions

Noirly Gym uses 18 regions (`src/domain/muscles.ts`): chest, front delts, side delts, rear delts, traps, lats, upper back, lower back, biceps, triceps, forearms, abs, obliques, glutes, quads, hamstrings, calves, adductors.

Broad labels map to several regions: Shoulders → front + side delts, Upper Back → upper back + traps, Back → lats + upper back, Posterior Chain → glutes + hamstrings + lower back, Core → abs + obliques, Legs → quads + hamstrings + glutes, Hips → glutes + adductors, Grip → forearms, Groin → adductors.

**Not mappable:** `Mobility` and `Cardio` describe a training goal, not a muscle, so they map to no region. Exercises with only these labels still show in the library but never light up the body map or count toward muscle volume.
