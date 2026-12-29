/**
 * 3D exercise loops, rendered from art/blender and made by encode_exercise.sh: one per mode, because
 * phones cannot play transparent MP4s. Each loop starts on the same picture as its still.
 */
import type { ImageSourcePropType } from 'react-native';

export type Clip = {
  /** On the dark page colour. */
  dark: number;
  /** On the light page colour. */
  light: number;
  /** Transparent, so one works in both modes. */
  still: ImageSourcePropType;
};

/** Clips by exercise id. Only add one here if it shows that exact movement. */
export const CLIPS: Record<string, Clip> = {
  squat: {
    dark: require('@/assets/exercises/squat-dark.mp4'),
    light: require('@/assets/exercises/squat-light.mp4'),
    still: require('@/assets/exercises/squat-still.webp'),
  },
  'bench-press': {
    dark: require('@/assets/exercises/bench-press-dark.mp4'),
    light: require('@/assets/exercises/bench-press-light.mp4'),
    still: require('@/assets/exercises/bench-press-still.webp'),
  },
  'incline-press': {
    dark: require('@/assets/exercises/incline-press-dark.mp4'),
    light: require('@/assets/exercises/incline-press-light.mp4'),
    still: require('@/assets/exercises/incline-press-still.webp'),
  },
  'seated-press': {
    dark: require('@/assets/exercises/seated-press-dark.mp4'),
    light: require('@/assets/exercises/seated-press-light.mp4'),
    still: require('@/assets/exercises/seated-press-still.webp'),
  },
  'biceps-curl': {
    dark: require('@/assets/exercises/biceps-curl-dark.mp4'),
    light: require('@/assets/exercises/biceps-curl-light.mp4'),
    still: require('@/assets/exercises/biceps-curl-still.webp'),
  },
  'seated-curl': {
    dark: require('@/assets/exercises/seated-curl-dark.mp4'),
    light: require('@/assets/exercises/seated-curl-light.mp4'),
    still: require('@/assets/exercises/seated-curl-still.webp'),
  },
  fly: {
    dark: require('@/assets/exercises/fly-dark.mp4'),
    light: require('@/assets/exercises/fly-light.mp4'),
    still: require('@/assets/exercises/fly-still.webp'),
  },
  'decline-press': {
    dark: require('@/assets/exercises/decline-press-dark.mp4'),
    light: require('@/assets/exercises/decline-press-light.mp4'),
    still: require('@/assets/exercises/decline-press-still.webp'),
  },
  'standing-press': {
    dark: require('@/assets/exercises/standing-press-dark.mp4'),
    light: require('@/assets/exercises/standing-press-light.mp4'),
    still: require('@/assets/exercises/standing-press-still.webp'),
  },
  'incline-curl': {
    dark: require('@/assets/exercises/incline-curl-dark.mp4'),
    light: require('@/assets/exercises/incline-curl-light.mp4'),
    still: require('@/assets/exercises/incline-curl-still.webp'),
  },
  'incline-fly': {
    dark: require('@/assets/exercises/incline-fly-dark.mp4'),
    light: require('@/assets/exercises/incline-fly-light.mp4'),
    still: require('@/assets/exercises/incline-fly-still.webp'),
  },
  'decline-fly': {
    dark: require('@/assets/exercises/decline-fly-dark.mp4'),
    light: require('@/assets/exercises/decline-fly-light.mp4'),
    still: require('@/assets/exercises/decline-fly-still.webp'),
  },
  'goblet-squat': {
    dark: require('@/assets/exercises/goblet-squat-dark.mp4'),
    light: require('@/assets/exercises/goblet-squat-light.mp4'),
    still: require('@/assets/exercises/goblet-squat-still.webp'),
  },
  'romanian-deadlift': {
    dark: require('@/assets/exercises/romanian-deadlift-dark.mp4'),
    light: require('@/assets/exercises/romanian-deadlift-light.mp4'),
    still: require('@/assets/exercises/romanian-deadlift-still.webp'),
  },
  'calf-raise': {
    dark: require('@/assets/exercises/calf-raise-dark.mp4'),
    light: require('@/assets/exercises/calf-raise-light.mp4'),
    still: require('@/assets/exercises/calf-raise-still.webp'),
  },
  'one-arm-row': {
    dark: require('@/assets/exercises/one-arm-row-dark.mp4'),
    light: require('@/assets/exercises/one-arm-row-light.mp4'),
    still: require('@/assets/exercises/one-arm-row-still.webp'),
  },
  shrug: {
    dark: require('@/assets/exercises/shrug-dark.mp4'),
    light: require('@/assets/exercises/shrug-light.mp4'),
    still: require('@/assets/exercises/shrug-still.webp'),
  },
  'side-raise': {
    dark: require('@/assets/exercises/side-raise-dark.mp4'),
    light: require('@/assets/exercises/side-raise-light.mp4'),
    still: require('@/assets/exercises/side-raise-still.webp'),
  },
  'hammer-curl': {
    dark: require('@/assets/exercises/hammer-curl-dark.mp4'),
    light: require('@/assets/exercises/hammer-curl-light.mp4'),
    still: require('@/assets/exercises/hammer-curl-still.webp'),
  },
  'overhead-extension': {
    dark: require('@/assets/exercises/overhead-extension-dark.mp4'),
    light: require('@/assets/exercises/overhead-extension-light.mp4'),
    still: require('@/assets/exercises/overhead-extension-still.webp'),
  },
  'side-bend': {
    dark: require('@/assets/exercises/side-bend-dark.mp4'),
    light: require('@/assets/exercises/side-bend-light.mp4'),
    still: require('@/assets/exercises/side-bend-still.webp'),
  },
  lunge: {
    dark: require('@/assets/exercises/lunge-dark.mp4'),
    light: require('@/assets/exercises/lunge-light.mp4'),
    still: require('@/assets/exercises/lunge-still.webp'),
  },
  'step-up': {
    dark: require('@/assets/exercises/step-up-dark.mp4'),
    light: require('@/assets/exercises/step-up-light.mp4'),
    still: require('@/assets/exercises/step-up-still.webp'),
  },
  pullover: {
    dark: require('@/assets/exercises/pullover-dark.mp4'),
    light: require('@/assets/exercises/pullover-light.mp4'),
    still: require('@/assets/exercises/pullover-still.webp'),
  },
  'bent-over-row': {
    dark: require('@/assets/exercises/bent-over-row-dark.mp4'),
    light: require('@/assets/exercises/bent-over-row-light.mp4'),
    still: require('@/assets/exercises/bent-over-row-still.webp'),
  },
  'arnold-press': {
    dark: require('@/assets/exercises/arnold-press-dark.mp4'),
    light: require('@/assets/exercises/arnold-press-light.mp4'),
    still: require('@/assets/exercises/arnold-press-still.webp'),
  },
  'front-raise': {
    dark: require('@/assets/exercises/front-raise-dark.mp4'),
    light: require('@/assets/exercises/front-raise-light.mp4'),
    still: require('@/assets/exercises/front-raise-still.webp'),
  },
  'rear-raise': {
    dark: require('@/assets/exercises/rear-raise-dark.mp4'),
    light: require('@/assets/exercises/rear-raise-light.mp4'),
    still: require('@/assets/exercises/rear-raise-still.webp'),
  },
  'concentration-curl': {
    dark: require('@/assets/exercises/concentration-curl-dark.mp4'),
    light: require('@/assets/exercises/concentration-curl-light.mp4'),
    still: require('@/assets/exercises/concentration-curl-still.webp'),
  },
  'lying-extension': {
    dark: require('@/assets/exercises/lying-extension-dark.mp4'),
    light: require('@/assets/exercises/lying-extension-light.mp4'),
    still: require('@/assets/exercises/lying-extension-still.webp'),
  },
  kickback: {
    dark: require('@/assets/exercises/kickback-dark.mp4'),
    light: require('@/assets/exercises/kickback-light.mp4'),
    still: require('@/assets/exercises/kickback-still.webp'),
  },
  'wrist-curl': {
    dark: require('@/assets/exercises/wrist-curl-dark.mp4'),
    light: require('@/assets/exercises/wrist-curl-light.mp4'),
    still: require('@/assets/exercises/wrist-curl-still.webp'),
  },
  'split-squat': {
    dark: require('@/assets/exercises/split-squat-dark.mp4'),
    light: require('@/assets/exercises/split-squat-light.mp4'),
    still: require('@/assets/exercises/split-squat-still.webp'),
  },
  'single-leg-squat': {
    dark: require('@/assets/exercises/single-leg-squat-dark.mp4'),
    light: require('@/assets/exercises/single-leg-squat-light.mp4'),
    still: require('@/assets/exercises/single-leg-squat-still.webp'),
  },
  'single-leg-deadlift': {
    dark: require('@/assets/exercises/single-leg-deadlift-dark.mp4'),
    light: require('@/assets/exercises/single-leg-deadlift-light.mp4'),
    still: require('@/assets/exercises/single-leg-deadlift-still.webp'),
  },
  'incline-row': {
    dark: require('@/assets/exercises/incline-row-dark.mp4'),
    light: require('@/assets/exercises/incline-row-light.mp4'),
    still: require('@/assets/exercises/incline-row-still.webp'),
  },
  'incline-y-raise': {
    dark: require('@/assets/exercises/incline-y-raise-dark.mp4'),
    light: require('@/assets/exercises/incline-y-raise-light.mp4'),
    still: require('@/assets/exercises/incline-y-raise-still.webp'),
  },
  'push-press': {
    dark: require('@/assets/exercises/push-press-dark.mp4'),
    light: require('@/assets/exercises/push-press-light.mp4'),
    still: require('@/assets/exercises/push-press-still.webp'),
  },
  'zottman-curl': {
    dark: require('@/assets/exercises/zottman-curl-dark.mp4'),
    light: require('@/assets/exercises/zottman-curl-light.mp4'),
    still: require('@/assets/exercises/zottman-curl-still.webp'),
  },
  'tate-press': {
    dark: require('@/assets/exercises/tate-press-dark.mp4'),
    light: require('@/assets/exercises/tate-press-light.mp4'),
    still: require('@/assets/exercises/tate-press-still.webp'),
  },
  clean: {
    dark: require('@/assets/exercises/clean-dark.mp4'),
    light: require('@/assets/exercises/clean-light.mp4'),
    still: require('@/assets/exercises/clean-still.webp'),
  },
  'one-arm-snatch': {
    dark: require('@/assets/exercises/one-arm-snatch-dark.mp4'),
    light: require('@/assets/exercises/one-arm-snatch-light.mp4'),
    still: require('@/assets/exercises/one-arm-snatch-still.webp'),
  },
  burpee: {
    dark: require('@/assets/exercises/burpee-dark.mp4'),
    light: require('@/assets/exercises/burpee-light.mp4'),
    still: require('@/assets/exercises/burpee-still.webp'),
  },
  'dead-bug': {
    dark: require('@/assets/exercises/dead-bug-dark.mp4'),
    light: require('@/assets/exercises/dead-bug-light.mp4'),
    still: require('@/assets/exercises/dead-bug-still.webp'),
  },
  crunch: {
    dark: require('@/assets/exercises/crunch-dark.mp4'),
    light: require('@/assets/exercises/crunch-light.mp4'),
    still: require('@/assets/exercises/crunch-still.webp'),
  },
  'reverse-crunch': {
    dark: require('@/assets/exercises/reverse-crunch-dark.mp4'),
    light: require('@/assets/exercises/reverse-crunch-light.mp4'),
    still: require('@/assets/exercises/reverse-crunch-still.webp'),
  },
  plank: {
    dark: require('@/assets/exercises/plank-dark.mp4'),
    light: require('@/assets/exercises/plank-light.mp4'),
    still: require('@/assets/exercises/plank-still.webp'),
  },
  'russian-twist': {
    dark: require('@/assets/exercises/russian-twist-dark.mp4'),
    light: require('@/assets/exercises/russian-twist-light.mp4'),
    still: require('@/assets/exercises/russian-twist-still.webp'),
  },
  'leg-raise': {
    dark: require('@/assets/exercises/leg-raise-dark.mp4'),
    light: require('@/assets/exercises/leg-raise-light.mp4'),
    still: require('@/assets/exercises/leg-raise-still.webp'),
  },
  'side-plank': {
    dark: require('@/assets/exercises/side-plank-dark.mp4'),
    light: require('@/assets/exercises/side-plank-light.mp4'),
    still: require('@/assets/exercises/side-plank-still.webp'),
  },
  'bicycle-crunch': {
    dark: require('@/assets/exercises/bicycle-crunch-dark.mp4'),
    light: require('@/assets/exercises/bicycle-crunch-light.mp4'),
    still: require('@/assets/exercises/bicycle-crunch-still.webp'),
  },
  'mountain-climber': {
    dark: require('@/assets/exercises/mountain-climber-dark.mp4'),
    light: require('@/assets/exercises/mountain-climber-light.mp4'),
    still: require('@/assets/exercises/mountain-climber-still.webp'),
  },
  'decline-crunch': {
    dark: require('@/assets/exercises/decline-crunch-dark.mp4'),
    light: require('@/assets/exercises/decline-crunch-light.mp4'),
    still: require('@/assets/exercises/decline-crunch-still.webp'),
  },
  'bench-leg-pull-in': {
    dark: require('@/assets/exercises/bench-leg-pull-in-dark.mp4'),
    light: require('@/assets/exercises/bench-leg-pull-in-light.mp4'),
    still: require('@/assets/exercises/bench-leg-pull-in-still.webp'),
  },
  'v-up': {
    dark: require('@/assets/exercises/v-up-dark.mp4'),
    light: require('@/assets/exercises/v-up-light.mp4'),
    still: require('@/assets/exercises/v-up-still.webp'),
  },
  'glute-bridge': {
    dark: require('@/assets/exercises/glute-bridge-dark.mp4'),
    light: require('@/assets/exercises/glute-bridge-light.mp4'),
    still: require('@/assets/exercises/glute-bridge-still.webp'),
  },
  'sumo-squat': {
    dark: require('@/assets/exercises/sumo-squat-dark.mp4'),
    light: require('@/assets/exercises/sumo-squat-light.mp4'),
    still: require('@/assets/exercises/sumo-squat-still.webp'),
  },
  'floor-split-squat': {
    dark: require('@/assets/exercises/floor-split-squat-dark.mp4'),
    light: require('@/assets/exercises/floor-split-squat-light.mp4'),
    still: require('@/assets/exercises/floor-split-squat-still.webp'),
  },
  'seated-calf-raise': {
    dark: require('@/assets/exercises/seated-calf-raise-dark.mp4'),
    light: require('@/assets/exercises/seated-calf-raise-light.mp4'),
    still: require('@/assets/exercises/seated-calf-raise-still.webp'),
  },
  'hip-thrust': {
    dark: require('@/assets/exercises/hip-thrust-dark.mp4'),
    light: require('@/assets/exercises/hip-thrust-light.mp4'),
    still: require('@/assets/exercises/hip-thrust-still.webp'),
  },
  'front-squat': {
    dark: require('@/assets/exercises/front-squat-dark.mp4'),
    light: require('@/assets/exercises/front-squat-light.mp4'),
    still: require('@/assets/exercises/front-squat-still.webp'),
  },
  'side-lunge': {
    dark: require('@/assets/exercises/side-lunge-dark.mp4'),
    light: require('@/assets/exercises/side-lunge-light.mp4'),
    still: require('@/assets/exercises/side-lunge-still.webp'),
  },
  'single-leg-calf-raise': {
    dark: require('@/assets/exercises/single-leg-calf-raise-dark.mp4'),
    light: require('@/assets/exercises/single-leg-calf-raise-light.mp4'),
    still: require('@/assets/exercises/single-leg-calf-raise-still.webp'),
  },
  'kickstand-deadlift': {
    dark: require('@/assets/exercises/kickstand-deadlift-dark.mp4'),
    light: require('@/assets/exercises/kickstand-deadlift-light.mp4'),
    still: require('@/assets/exercises/kickstand-deadlift-still.webp'),
  },
  'cross-body-curl': {
    dark: require('@/assets/exercises/cross-body-curl-dark.mp4'),
    light: require('@/assets/exercises/cross-body-curl-light.mp4'),
    still: require('@/assets/exercises/cross-body-curl-still.webp'),
  },
  'close-grip-press': {
    dark: require('@/assets/exercises/close-grip-press-dark.mp4'),
    light: require('@/assets/exercises/close-grip-press-light.mp4'),
    still: require('@/assets/exercises/close-grip-press-still.webp'),
  },
  'reverse-curl': {
    dark: require('@/assets/exercises/reverse-curl-dark.mp4'),
    light: require('@/assets/exercises/reverse-curl-light.mp4'),
    still: require('@/assets/exercises/reverse-curl-still.webp'),
  },
  'preacher-curl': {
    dark: require('@/assets/exercises/preacher-curl-dark.mp4'),
    light: require('@/assets/exercises/preacher-curl-light.mp4'),
    still: require('@/assets/exercises/preacher-curl-still.webp'),
  },
  'one-arm-extension': {
    dark: require('@/assets/exercises/one-arm-extension-dark.mp4'),
    light: require('@/assets/exercises/one-arm-extension-light.mp4'),
    still: require('@/assets/exercises/one-arm-extension-still.webp'),
  },
  'bench-dip': {
    dark: require('@/assets/exercises/bench-dip-dark.mp4'),
    light: require('@/assets/exercises/bench-dip-light.mp4'),
    still: require('@/assets/exercises/bench-dip-still.webp'),
  },
  'reverse-wrist-curl': {
    dark: require('@/assets/exercises/reverse-wrist-curl-dark.mp4'),
    light: require('@/assets/exercises/reverse-wrist-curl-light.mp4'),
    still: require('@/assets/exercises/reverse-wrist-curl-still.webp'),
  },
  'spider-curl': {
    dark: require('@/assets/exercises/spider-curl-dark.mp4'),
    light: require('@/assets/exercises/spider-curl-light.mp4'),
    still: require('@/assets/exercises/spider-curl-still.webp'),
  },
  'one-arm-press': {
    dark: require('@/assets/exercises/one-arm-press-dark.mp4'),
    light: require('@/assets/exercises/one-arm-press-light.mp4'),
    still: require('@/assets/exercises/one-arm-press-still.webp'),
  },
  'upright-row': {
    dark: require('@/assets/exercises/upright-row-dark.mp4'),
    light: require('@/assets/exercises/upright-row-light.mp4'),
    still: require('@/assets/exercises/upright-row-still.webp'),
  },
  'external-rotation': {
    dark: require('@/assets/exercises/external-rotation-dark.mp4'),
    light: require('@/assets/exercises/external-rotation-light.mp4'),
    still: require('@/assets/exercises/external-rotation-still.webp'),
  },
  'supported-rear-raise': {
    dark: require('@/assets/exercises/supported-rear-raise-dark.mp4'),
    light: require('@/assets/exercises/supported-rear-raise-light.mp4'),
    still: require('@/assets/exercises/supported-rear-raise-still.webp'),
  },
  'incline-side-raise': {
    dark: require('@/assets/exercises/incline-side-raise-dark.mp4'),
    light: require('@/assets/exercises/incline-side-raise-light.mp4'),
    still: require('@/assets/exercises/incline-side-raise-still.webp'),
  },
  'cuban-press': {
    dark: require('@/assets/exercises/cuban-press-dark.mp4'),
    light: require('@/assets/exercises/cuban-press-light.mp4'),
    still: require('@/assets/exercises/cuban-press-still.webp'),
  },
  'floor-press': {
    dark: require('@/assets/exercises/floor-press-dark.mp4'),
    light: require('@/assets/exercises/floor-press-light.mp4'),
    still: require('@/assets/exercises/floor-press-still.webp'),
  },
  'push-up': {
    dark: require('@/assets/exercises/push-up-dark.mp4'),
    light: require('@/assets/exercises/push-up-light.mp4'),
    still: require('@/assets/exercises/push-up-still.webp'),
  },
  'one-arm-bench-press': {
    dark: require('@/assets/exercises/one-arm-bench-press-dark.mp4'),
    light: require('@/assets/exercises/one-arm-bench-press-light.mp4'),
    still: require('@/assets/exercises/one-arm-bench-press-still.webp'),
  },
  'feet-up-push-up': {
    dark: require('@/assets/exercises/feet-up-push-up-dark.mp4'),
    light: require('@/assets/exercises/feet-up-push-up-light.mp4'),
    still: require('@/assets/exercises/feet-up-push-up-still.webp'),
  },
  deadlift: {
    dark: require('@/assets/exercises/deadlift-dark.mp4'),
    light: require('@/assets/exercises/deadlift-light.mp4'),
    still: require('@/assets/exercises/deadlift-still.webp'),
  },
  superman: {
    dark: require('@/assets/exercises/superman-dark.mp4'),
    light: require('@/assets/exercises/superman-light.mp4'),
    still: require('@/assets/exercises/superman-still.webp'),
  },
  'reverse-grip-row': {
    dark: require('@/assets/exercises/reverse-grip-row-dark.mp4'),
    light: require('@/assets/exercises/reverse-grip-row-light.mp4'),
    still: require('@/assets/exercises/reverse-grip-row-still.webp'),
  },
  'renegade-row': {
    dark: require('@/assets/exercises/renegade-row-dark.mp4'),
    light: require('@/assets/exercises/renegade-row-light.mp4'),
    still: require('@/assets/exercises/renegade-row-still.webp'),
  },
  'farmers-walk': {
    dark: require('@/assets/exercises/farmers-walk-dark.mp4'),
    light: require('@/assets/exercises/farmers-walk-light.mp4'),
    still: require('@/assets/exercises/farmers-walk-still.webp'),
  },
  thruster: {
    dark: require('@/assets/exercises/thruster-dark.mp4'),
    light: require('@/assets/exercises/thruster-light.mp4'),
    still: require('@/assets/exercises/thruster-still.webp'),
  },
  'dumbbell-swing': {
    dark: require('@/assets/exercises/dumbbell-swing-dark.mp4'),
    light: require('@/assets/exercises/dumbbell-swing-light.mp4'),
    still: require('@/assets/exercises/dumbbell-swing-still.webp'),
  },
  'clean-and-press': {
    dark: require('@/assets/exercises/clean-and-press-dark.mp4'),
    light: require('@/assets/exercises/clean-and-press-light.mp4'),
    still: require('@/assets/exercises/clean-and-press-still.webp'),
  },
  'jumping-jack': {
    dark: require('@/assets/exercises/jumping-jack-dark.mp4'),
    light: require('@/assets/exercises/jumping-jack-light.mp4'),
    still: require('@/assets/exercises/jumping-jack-still.webp'),
  },
  'high-knees': {
    dark: require('@/assets/exercises/high-knees-dark.mp4'),
    light: require('@/assets/exercises/high-knees-light.mp4'),
    still: require('@/assets/exercises/high-knees-still.webp'),
  },
  'arm-circles': {
    dark: require('@/assets/exercises/arm-circles-dark.mp4'),
    light: require('@/assets/exercises/arm-circles-light.mp4'),
    still: require('@/assets/exercises/arm-circles-still.webp'),
  },
  'hip-circles': {
    dark: require('@/assets/exercises/hip-circles-dark.mp4'),
    light: require('@/assets/exercises/hip-circles-light.mp4'),
    still: require('@/assets/exercises/hip-circles-still.webp'),
  },
  'cat-camel': {
    dark: require('@/assets/exercises/cat-camel-dark.mp4'),
    light: require('@/assets/exercises/cat-camel-light.mp4'),
    still: require('@/assets/exercises/cat-camel-still.webp'),
  },
  'thread-the-needle': {
    dark: require('@/assets/exercises/thread-the-needle-dark.mp4'),
    light: require('@/assets/exercises/thread-the-needle-light.mp4'),
    still: require('@/assets/exercises/thread-the-needle-still.webp'),
  },
  'hip-flexor-stretch': {
    dark: require('@/assets/exercises/hip-flexor-stretch-dark.mp4'),
    light: require('@/assets/exercises/hip-flexor-stretch-light.mp4'),
    still: require('@/assets/exercises/hip-flexor-stretch-still.webp'),
  },
  'greatest-stretch': {
    dark: require('@/assets/exercises/greatest-stretch-dark.mp4'),
    light: require('@/assets/exercises/greatest-stretch-light.mp4'),
    still: require('@/assets/exercises/greatest-stretch-still.webp'),
  },
  'knee-push-up': {
    dark: require('@/assets/exercises/knee-push-up-dark.mp4'),
    light: require('@/assets/exercises/knee-push-up-light.mp4'),
    still: require('@/assets/exercises/knee-push-up-still.webp'),
  },
  'bodyweight-reverse-lunge': {
    dark: require('@/assets/exercises/bodyweight-reverse-lunge-dark.mp4'),
    light: require('@/assets/exercises/bodyweight-reverse-lunge-light.mp4'),
    still: require('@/assets/exercises/bodyweight-reverse-lunge-still.webp'),
  },
  'bird-dog': {
    dark: require('@/assets/exercises/bird-dog-dark.mp4'),
    light: require('@/assets/exercises/bird-dog-light.mp4'),
    still: require('@/assets/exercises/bird-dog-still.webp'),
  },
  'fire-hydrant': {
    dark: require('@/assets/exercises/fire-hydrant-dark.mp4'),
    light: require('@/assets/exercises/fire-hydrant-light.mp4'),
    still: require('@/assets/exercises/fire-hydrant-still.webp'),
  },
  'dumbbell-leg-extension': {
    dark: require('@/assets/exercises/dumbbell-leg-extension-dark.mp4'),
    light: require('@/assets/exercises/dumbbell-leg-extension-light.mp4'),
    still: require('@/assets/exercises/dumbbell-leg-extension-still.webp'),
  },
  'dumbbell-leg-curl': {
    dark: require('@/assets/exercises/dumbbell-leg-curl-dark.mp4'),
    light: require('@/assets/exercises/dumbbell-leg-curl-light.mp4'),
    still: require('@/assets/exercises/dumbbell-leg-curl-still.webp'),
  },
  'pike-push-up': {
    dark: require('@/assets/exercises/pike-push-up-dark.mp4'),
    light: require('@/assets/exercises/pike-push-up-light.mp4'),
    still: require('@/assets/exercises/pike-push-up-still.webp'),
  },
  'suitcase-carry': {
    dark: require('@/assets/exercises/suitcase-carry-dark.mp4'),
    light: require('@/assets/exercises/suitcase-carry-light.mp4'),
    still: require('@/assets/exercises/suitcase-carry-still.webp'),
  },
  'tibialis-raise': {
    dark: require('@/assets/exercises/tibialis-raise-dark.mp4'),
    light: require('@/assets/exercises/tibialis-raise-light.mp4'),
    still: require('@/assets/exercises/tibialis-raise-still.webp'),
  },
  'turkish-get-up': {
    dark: require('@/assets/exercises/turkish-get-up-dark.mp4'),
    light: require('@/assets/exercises/turkish-get-up-light.mp4'),
    still: require('@/assets/exercises/turkish-get-up-still.webp'),
  },
  windmill: {
    dark: require('@/assets/exercises/windmill-dark.mp4'),
    light: require('@/assets/exercises/windmill-light.mp4'),
    still: require('@/assets/exercises/windmill-still.webp'),
  },
  'man-maker': {
    dark: require('@/assets/exercises/man-maker-dark.mp4'),
    light: require('@/assets/exercises/man-maker-light.mp4'),
    still: require('@/assets/exercises/man-maker-still.webp'),
  },
};
