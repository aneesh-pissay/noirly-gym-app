/**
 * Noirly Gym's own 3D exercise loops, rendered from art/blender (male-rigged.blend and
 * male-bench.blend) with render_exercise.py. Each loop starts on the same picture as its still, so
 * swapping the still for the video does not jump. The still needs its own file name (-still):
 * Android drops extensions, so squat.mp4 and squat.webp would be the same resource.
 */
import type { ImageSourcePropType } from 'react-native';

export type ExerciseVideo = {
  /** Silent looping MP4 on the art card colour. */
  video: number;
  /** Still for lists, loading and reduced motion. */
  still: ImageSourcePropType;
};

const bicepsCurl: ExerciseVideo = {
  video: require('@/assets/exercises/biceps-curl.mp4'),
  still: require('@/assets/exercises/biceps-curl-still.webp'),
};
const standingPress: ExerciseVideo = {
  video: require('@/assets/exercises/standing-press.mp4'),
  still: require('@/assets/exercises/standing-press-still.webp'),
};
const squat: ExerciseVideo = {
  video: require('@/assets/exercises/squat.mp4'),
  still: require('@/assets/exercises/squat-still.webp'),
};
const benchPress: ExerciseVideo = {
  video: require('@/assets/exercises/bench-press.mp4'),
  still: require('@/assets/exercises/bench-press-still.webp'),
};
const fly: ExerciseVideo = {
  video: require('@/assets/exercises/fly.mp4'),
  still: require('@/assets/exercises/fly-still.webp'),
};
const inclinePress: ExerciseVideo = {
  video: require('@/assets/exercises/incline-press.mp4'),
  still: require('@/assets/exercises/incline-press-still.webp'),
};
const inclineFly: ExerciseVideo = {
  video: require('@/assets/exercises/incline-fly.mp4'),
  still: require('@/assets/exercises/incline-fly-still.webp'),
};
const declinePress: ExerciseVideo = {
  video: require('@/assets/exercises/decline-press.mp4'),
  still: require('@/assets/exercises/decline-press-still.webp'),
};
const declineFly: ExerciseVideo = {
  video: require('@/assets/exercises/decline-fly.mp4'),
  still: require('@/assets/exercises/decline-fly-still.webp'),
};
const seatedPress: ExerciseVideo = {
  video: require('@/assets/exercises/seated-press.mp4'),
  still: require('@/assets/exercises/seated-press-still.webp'),
};
const seatedCurl: ExerciseVideo = {
  video: require('@/assets/exercises/seated-curl.mp4'),
  still: require('@/assets/exercises/seated-curl-still.webp'),
};
const inclineCurl: ExerciseVideo = {
  video: require('@/assets/exercises/incline-curl.mp4'),
  still: require('@/assets/exercises/incline-curl-still.webp'),
};

/** Videos by exercise slug. Only list an exercise here if the loop shows that exact movement. */
export const EXERCISE_VIDEOS: Record<string, ExerciseVideo> = {
  'dumbbell-biceps-curl': bicepsCurl,
  'dumbbell-standing-biceps-curl': bicepsCurl,
  'dumbbell-standing-overhead-press': standingPress,
  'dumbbell-squat': squat,
  // flat bench
  'dumbbell-bench-press': benchPress,
  'dumbbell-fly': fly,
  'dumbbell-flyes': fly,
  // incline bench
  'dumbbell-incline-bench-press': inclinePress,
  'incline-dumbbell-press': inclinePress,
  'dumbbell-incline-fly': inclineFly,
  'incline-dumbbell-flyes': inclineFly,
  'dumbbell-incline-biceps-curl': inclineCurl,
  'dumbbell-incline-curl': inclineCurl,
  // decline bench
  'dumbbell-decline-bench-press': declinePress,
  'dumbbell-decline-fly': declineFly,
  'decline-dumbbell-flyes': declineFly,
  // seated
  'dumbbell-bench-seated-press': seatedPress,
  'dumbbell-seated-shoulder-press': seatedPress,
  'dumbbell-shoulder-press': seatedPress,
  'seated-dumbbell-press': seatedPress,
  'dumbbell-seated-bicep-curl': seatedCurl,
  'dumbbell-seated-curl': seatedCurl,
};
