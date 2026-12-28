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
};
