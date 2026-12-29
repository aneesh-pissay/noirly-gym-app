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
tabs: none. There are only two top-level places, so exercises open from the header.
Home         a row of types (My plan, Full body, Legs, Core, ...)
             My plan: this week, the picked day and what comes next. Before there is a plan:
             the next workout of the level, and "Plan your week"
             a level switch, except on My plan once there is a plan
Level        first run, full screen (which root is shown depends on the saved level)
Home         → push Workout/:id, push Exercises, push Question/1, push Calendar, push Day/:date
  Question   one question per screen; the last one makes the plan and returns to Home
  Calendar   → push Day/:date, push Workout/:id, push PlanSettings
  PlanSettings → push Question (one, with Save)
  Workout    → push Exercise/:id, full-screen Player/:id
  Exercises  → push Exercise/:id
  Player     full screen, X to close; a timed warm-up first, with one tap to skip it
entry points: Exercises ← "All exercises" (Home header)
sheets: none
android back: default pop; Player confirms once a set is done
max taps to any core screen: 2
```

## Design system

- **Signature:** the 3D man stands directly in the screen. Each video comes in a dark and a
  light version on that mode's page colour, so there is no box around him in either.
- **Colour:** one graphite ramp, one accent (Noirly gold). Gold marks the one main action and the
  muscles an exercise trains. Nothing else is gold.
- **Type:** Hanken Grotesk only. Roles: display, title, body, caption, plus the player's timer.
- **Shape:** buttons and controls 12, pictures 12. No shadows, gradients or blur.
- **Grouping:** space and hairlines, not cards.
- **Spacing:** 4, 8, 12, 16, 20, 24, 32. Side padding is always 20.
- **Touch:** at least 48 dp. Presses scale to 0.98, or not at all with reduced motion.
- **Haptics:** light on a finished set, success at the end of a workout and when rest ends.
- **Days:** a check is done, a dot is training, a ring is missed, no mark is rest. Today has a
  border and the picked day a fill. Never colour alone.
- **Missed days:** nothing is lost and nobody is told off. The workouts shift to the next day.
- **Missing video:** show the body figure with the trained muscles lit. Never show a video of a
  different movement.

## Risks taken

- No tab bar. Gain: more room for the picture. Cost: revisit it if progress tracking comes back.
- Page colours tied to the video backgrounds. Gain: no frame around him. Cost: changing a page colour
  means running `art/blender/encode_exercise.sh` again for every video.
