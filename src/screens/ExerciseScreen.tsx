import React from 'react';
import { ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useIsFocused } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Stage } from '@/components/ExercisePicture';
import { Text } from '@/components/Text';
import { exerciseById, type Exercise } from '@/data/exercises';
import { muscleList } from '@/data/muscles';
import type { ScreenProps } from '@/navigation/types';
import { useTheme } from '@/theme/theme';
import { GUTTER } from '@/theme/tokens';

const BENCH: Record<NonNullable<Exercise['bench']>, string> = {
  flat: 'Dumbbells and a flat bench',
  incline: 'Dumbbells and the bench at 30 to 45 degrees',
  steep: 'Dumbbells and the bench at about 60 degrees',
  decline: 'Dumbbells and the bench on decline',
};
const BENCH_ONLY: typeof BENCH = {
  flat: 'A flat bench',
  incline: 'The bench at 30 to 45 degrees',
  steep: 'The bench at about 60 degrees',
  decline: 'The bench on decline',
};

function needs({ bench, bodyweight }: Exercise): string {
  if (bodyweight) {
    return bench ? BENCH_ONLY[bench] : 'Only the floor';
  }
  return bench ? BENCH[bench] : 'Dumbbells';
}

export function ExerciseScreen({ route }: ScreenProps<'Exercise'>) {
  const exercise = exerciseById(route.params.id);
  const { colors } = useTheme();
  const focused = useIsFocused();
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  return (
    <ScrollView contentContainerStyle={{ paddingBottom: insets.bottom + 32 }}>
      <Stage exercise={exercise} height={Math.min(width, height * 0.46)} active={focused} />
      <View style={styles.content}>
        <Fact label="You need" value={needs(exercise)} />
        <Fact label="Works" value={muscleList(exercise.muscles)} />
        <Text variant="title" accessibilityRole="header" style={styles.heading}>
          How to do it
        </Text>
        {exercise.steps.map((step, i) => (
          <View key={step} style={styles.step} accessible>
            <Text variant="strong" tone="muted" style={styles.number}>
              {i + 1}
            </Text>
            <Text style={styles.stepText}>{step}</Text>
          </View>
        ))}
        <View style={[styles.cue, { borderTopColor: colors.line }]}>
          <Text variant="strong">Watch for</Text>
          <Text>{exercise.cue}</Text>
        </View>
      </View>
    </ScrollView>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <View accessible>
      <Text variant="caption" tone="muted">
        {label}
      </Text>
      <Text>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: GUTTER, paddingTop: 20, gap: 12 },
  heading: { marginTop: 16 },
  step: { flexDirection: 'row' },
  number: { width: 28 },
  stepText: { flex: 1 },
  cue: { marginTop: 8, paddingTop: 16, borderTopWidth: StyleSheet.hairlineWidth, gap: 2 },
});
