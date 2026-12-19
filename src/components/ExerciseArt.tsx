/**
 * Shows an exercise's picture: the user's own media if they attached some,
 * otherwise the linked workout-guide frames animated 1 → 2 → 3 → 2 (every ~600 ms).
 * The workout-guide art (white line art) is shown unmodified on a dark card.
 * Built-in exercises without workout-guide art show Noirly Gym's own figure drawing,
 * animated the same way.
 */
import React, { useEffect, useMemo, useState } from 'react';
import { Image, StyleSheet, View, type ViewStyle } from 'react-native';
import { SvgXml } from 'react-native-svg';
import Video from 'react-native-video';
import { useTranslation } from 'react-i18next';
import { WG_FRAMES } from '@/data/wg-assets.generated';
import { artSlugFor } from '@/domain/catalog';
import { figureFramesFor } from '@/domain/figure';
import { ART_CARD, ART_CARD_BORDER } from '@/theme/tokens';
import { useTheme } from '@/theme/ThemeProvider';
import { useReduceMotion } from '@/hooks/useReduceMotion';
import type { ExerciseRow } from '@/db/schema';
import { AppText, Icon } from './ui';

const SEQUENCE = [0, 1, 2, 1];
const FRAME_MS = 600;

type Props = {
  exercise: Pick<ExerciseRow, 'name' | 'slug' | 'customMediaUri' | 'customMediaType'>;
  size?: number;
  /** Animate frames / play video. Pass false when the view is off-screen. */
  active?: boolean;
  style?: ViewStyle;
};

export function ExerciseArt({ exercise, size = 280, active = true, style }: Props) {
  const { t } = useTranslation();
  const { colors, radius } = useTheme();
  const reduceMotion = useReduceMotion();
  const artSlug = artSlugFor(exercise.slug);
  const frames = artSlug ? WG_FRAMES[artSlug] : undefined;
  const figure = useMemo(
    () => (frames ? undefined : figureFramesFor(exercise.slug)),
    [frames, exercise.slug],
  );
  const animate = active && !reduceMotion && !!(frames || figure) && !exercise.customMediaUri;
  const [step, setStep] = useState(0);

  useEffect(() => {
    if (!animate) {
      setStep(0);
      return;
    }
    const id = setInterval(() => setStep(s => (s + 1) % SEQUENCE.length), FRAME_MS);
    return () => clearInterval(id);
  }, [animate]);

  const box = [styles.card, { width: size, height: size, borderRadius: radius.lg }, style];
  const label = t('art.label', { name: exercise.name });

  if (exercise.customMediaUri) {
    if (exercise.customMediaType === 'video') {
      return (
        <View style={[box, { backgroundColor: '#000' }]} accessible accessibilityLabel={label}>
          <Video
            source={{ uri: exercise.customMediaUri }}
            style={StyleSheet.absoluteFill}
            resizeMode="contain"
            muted
            repeat
            paused={!active}
            disableFocus
          />
        </View>
      );
    }
    return (
      <View style={[box, { backgroundColor: colors.surfaceRaised }]}>
        <Image
          source={{ uri: exercise.customMediaUri }}
          style={StyleSheet.absoluteFill}
          resizeMode="contain"
          accessibilityLabel={label}
        />
      </View>
    );
  }

  if (!frames && figure) {
    // With reduced motion, show the end of the movement, which reads best as a still.
    const index = animate ? SEQUENCE[step] : 2;
    return (
      <View style={[box, styles.artCard]} accessible accessibilityLabel={label} testID="figure-art">
        <SvgXml xml={figure[index]} width="100%" height="100%" />
      </View>
    );
  }

  if (!frames) {
    return (
      <View
        style={[box, { backgroundColor: colors.surfaceRaised }]}
        accessible
        accessibilityLabel={t('art.none')}
      >
        <Icon name="dumbbell" color={colors.textFaint} size={size / 3} />
        {size > 120 ? (
          <AppText tone="faint" variant="caption">
            {t('art.none')}
          </AppText>
        ) : null}
      </View>
    );
  }

  return (
    <View style={[box, styles.artCard]}>
      <Image
        source={frames[SEQUENCE[step]]}
        style={styles.frame}
        resizeMode="contain"
        accessibilityLabel={label}
        fadeDuration={0}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  card: { alignItems: 'center', justifyContent: 'center', overflow: 'hidden', gap: 8 },
  artCard: {
    backgroundColor: ART_CARD,
    borderColor: ART_CARD_BORDER,
    borderWidth: StyleSheet.hairlineWidth,
  },
  frame: { width: '100%', height: '100%' },
});
