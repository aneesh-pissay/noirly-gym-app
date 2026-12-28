/**
 * 3D exercise loops, rendered from art/blender. Each loop starts on the same picture as its still.
 * The still needs its own file name (-still): Android drops extensions, so squat.mp4 and squat.webp
 * would be the same resource.
 */
import type { ImageSourcePropType } from 'react-native';

export type Clip = { video: number; still: ImageSourcePropType };

/** Clips by exercise id. Only add one here if it shows that exact movement. */
export const CLIPS: Record<string, Clip> = {
  squat: {
    video: require('@/assets/exercises/squat.mp4'),
    still: require('@/assets/exercises/squat-still.webp'),
  },
  'bench-press': {
    video: require('@/assets/exercises/bench-press.mp4'),
    still: require('@/assets/exercises/bench-press-still.webp'),
  },
  'incline-press': {
    video: require('@/assets/exercises/incline-press.mp4'),
    still: require('@/assets/exercises/incline-press-still.webp'),
  },
  'seated-press': {
    video: require('@/assets/exercises/seated-press.mp4'),
    still: require('@/assets/exercises/seated-press-still.webp'),
  },
  'biceps-curl': {
    video: require('@/assets/exercises/biceps-curl.mp4'),
    still: require('@/assets/exercises/biceps-curl-still.webp'),
  },
  'seated-curl': {
    video: require('@/assets/exercises/seated-curl.mp4'),
    still: require('@/assets/exercises/seated-curl-still.webp'),
  },
  fly: {
    video: require('@/assets/exercises/fly.mp4'),
    still: require('@/assets/exercises/fly-still.webp'),
  },
  'decline-press': {
    video: require('@/assets/exercises/decline-press.mp4'),
    still: require('@/assets/exercises/decline-press-still.webp'),
  },
  'standing-press': {
    video: require('@/assets/exercises/standing-press.mp4'),
    still: require('@/assets/exercises/standing-press-still.webp'),
  },
  'incline-curl': {
    video: require('@/assets/exercises/incline-curl.mp4'),
    still: require('@/assets/exercises/incline-curl-still.webp'),
  },
  'incline-fly': {
    video: require('@/assets/exercises/incline-fly.mp4'),
    still: require('@/assets/exercises/incline-fly-still.webp'),
  },
  'decline-fly': {
    video: require('@/assets/exercises/decline-fly.mp4'),
    still: require('@/assets/exercises/decline-fly-still.webp'),
  },
};
