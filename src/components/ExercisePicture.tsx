import React, { useState } from 'react';
import { Image, StyleSheet, View } from 'react-native';
import Video, { ViewType } from 'react-native-video';
import type { Exercise } from '@/data/exercises';
import { muscleList } from '@/data/muscles';
import { CLIPS } from '@/data/videos';
import { useReduceMotion } from '@/hooks/useReduceMotion';
import { useTheme } from '@/theme/theme';
import { RADIUS, THUMB } from '@/theme/tokens';
import { BodyFigure, closeUp, sideFor } from './BodyFigure';

/** Small picture for lists. */
export function Thumb({ exercise, size = THUMB }: { exercise: Exercise; size?: number }) {
  const { colors } = useTheme();
  const clip = CLIPS[exercise.id];
  return (
    <View style={[styles.thumb, { width: size, height: size, backgroundColor: colors.raised }]}>
      {clip ? (
        <Image source={clip.still} style={styles.fill} resizeMode="contain" fadeDuration={0} />
      ) : (
        <BodyFigure
          muscles={exercise.muscles}
          side={sideFor(exercise.muscles)}
          height={size - 8}
          crop={closeUp(exercise.muscles)}
        />
      )}
    </View>
  );
}

type StageProps = {
  exercise: Exercise;
  height: number;
  /** Pass false when the screen is covered, so the video stops. */
  active?: boolean;
};

/**
 * Him doing the movement, with no frame: the video background is the colour of the card he stands in.
 * Without a video it shows the muscles, never a video of another movement.
 */
export function Stage({ exercise, height, active = true }: StageProps) {
  const { dark } = useTheme();
  const reduceMotion = useReduceMotion();
  const [failed, setFailed] = useState<number>();
  const clip = CLIPS[exercise.id];

  if (!clip) {
    return (
      <View
        style={[styles.stage, styles.figures, { height }]}
        accessible
        accessibilityLabel={`Works ${muscleList(exercise.muscles)}`}
      >
        <BodyFigure muscles={exercise.muscles} side="front" height={height * 0.8} />
        <BodyFigure muscles={exercise.muscles} side="back" height={height * 0.8} />
      </View>
    );
  }
  const video = dark ? clip.dark : clip.light;
  // The still sits under the video, so there is a picture while it loads or if it cannot play.
  // A texture view keeps the video's background the same colour as the card.
  return (
    <View
      style={[styles.stage, { height }]}
      accessible
      accessibilityRole="image"
      accessibilityLabel={`${exercise.name}, shown in 3D`}
    >
      <Image source={clip.still} style={styles.fill} resizeMode="contain" fadeDuration={0} />
      {active && !reduceMotion && failed !== video ? (
        <Video
          key={video}
          source={video}
          style={styles.fill}
          resizeMode="contain"
          muted
          repeat
          disableFocus
          shutterColor="transparent"
          viewType={ViewType.TEXTURE}
          onError={() => setFailed(video)}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  thumb: {
    borderRadius: RADIUS,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  stage: { width: '100%' },
  figures: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 32 },
  fill: { position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' },
});
