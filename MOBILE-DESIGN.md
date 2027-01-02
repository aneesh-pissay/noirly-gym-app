# Noirly Gym: mobile design

Read this before changing any screen. It follows
[mobile-taste-skill](https://github.com/draftbit/mobile-taste-skill).

## App Read

Fitness app for people training at home with adjustable dumbbells (2.5 to 24 kg) and one
adjustable bench (upright to decline). Calm, plain language, image led.

- Stack: bare React Native, React Navigation native stack, `StyleSheet` tokens.
- Platforms: Android first class, iOS best effort, web none.
- Posture: unified brand, with native headers and transitions.
- Offline: everything ships inside the app. The only network use is the update check and download
  from the GitHub releases. A failed automatic check stays silent.
- Dials: expression 5, motion 3, density 3.

## Nav Read

```
tabs (5):    Today · Calendar · Workouts · Exercises · Settings
Level        first run, full screen, before there are tabs
Today        with a plan: this week, the picked day, what comes next
             without: the next workout, and "Plan your week"
Calendar     month, the picked day; without a plan only what was done
Workouts     level switch (only for looking) and type chips over the list
Exercises    body part chips over the list
Settings     My plan (one row per answer), Workouts, Appearance, App (updates)
over the tabs, with a back button and no tab bar:
  Workout/:id → Exercise/:id, full-screen Player/:id
  Day/:date   change one day, from Today and Calendar
  Question    one question per screen; the last one opens Today. From Settings: one, with Save
  Player      full screen, X to close; a timed warm-up first (Settings can turn it off)
sheets: none
android back: default pop, from another tab to Today; Player confirms once a set is done
max taps to any core screen: 1
```

## Design system

- **Style:** Soft UI Evolution (the phone pick for fitness apps), with small quick feedback as the
  accent. Noirly's own colours and font stay; the style only sets shape, depth, spacing and motion.
- **Signature:** the 3D man stands in a card, or fills the player. Each video comes in a dark and a
  light version on that mode's card colour (`surface`), so there is no box around him in either.
- **Colour:** one graphite ramp, one accent (Noirly gold). Gold marks the one main action, progress
  (rings, bars, finished days) and the muscles an exercise trains. Nothing else is gold. As a line in
  light mode it is darker (`progress`), so it can be seen.
- **Type:** Hanken Grotesk only. Roles: display, title, body, caption, number for
  large figures, plus the player's timer.
- **Shape:** cards 20, buttons, controls and pictures 14. No gradients or blur.
- **Depth:** page, card, control: three steps of graphite. Light mode adds one soft shadow under
  cards (0 6 16 at 10%); dark mode has none.
- **Grouping:** one topic per card (`Card`), rows in a `Group` with hairlines. 12 between cards.
- **Progress:** `Ring` for a part of a whole and for countdowns, bars for the place in a workout.
  Large numbers first, small words under them (`Stats`).
- **Spacing:** 4, 8, 12, 16, 20, 24, 32. Beside and inside cards it is always 16.
- **Icons:** one set, in `src/theme/icons.ts`: 24 x 24 grid, lines of 2, round ends, like the app icon.
  Always beside words, except close, back, next and check. Never gold, apart from the done check.
- **Tab bar:** the picked tab has a filled pill, a filled-in icon and brighter words, never gold.
- **Placement:** big title top left, filters under it, content below, the main action at the bottom.
- **Touch:** at least 48 dp. Presses scale to 0.97. Rings fill in 0.6 s and
  beat in the last 3 seconds. With reduced motion nothing scales, fills or beats.
- **Haptics:** light on a finished set, success at the end of a workout and when rest ends.
- **Days:** a check is done, a dot is training, a ring is missed, no mark is rest. Today has a
  border and the picked day a fill. Never colour alone.
- **Missed days:** nothing is lost and nobody is told off. The workouts shift to the next day.
- **Missing video:** show the body figure with the trained muscles lit. Never show a video of a
  different movement.

## Risks taken

- Five tabs, the most a phone bar holds. Another top-level place has to go inside one of them.
- Card colours tied to the video backgrounds. Gain: no frame around him. Cost: changing a card colour
  means running `art/blender/encode_exercise.sh` again for every video.
