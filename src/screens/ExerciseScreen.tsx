import React from 'react';
import { ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useIsFocused } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Card, Group } from '@/components/Card';
import { Icon, type IconName } from '@/components/Icon';
import { Stage } from '@/components/ExercisePicture';
import { Text } from '@/components/Text';
import { exerciseById, type Exercise } from '@/data/exercises';
import { muscleList } from '@/data/muscles';
import type { ScreenProps } from '@/navigation/types';
import { useTheme } from '@/theme/theme';
import { GAP, GUTTER, SANS_MEDIUM } from '@/theme/tokens';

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

function needsIcon({ bench, bodyweight }: Exercise): IconName {
  return !bodyweight ? 'dumbbell' : bench ? 'bench' : 'mat';
}

export function ExerciseScreen({ route }: ScreenProps<'Exercise'>) {
  const exercise = exerciseById(route.params.id);
  const { colors } = useTheme();
  const focused = useIsFocused();
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  return (
    <ScrollView contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 24 }]}>
      <Card>
        <Stage exercise={exercise} height={Math.min(width, height * 0.44)} active={focused} />
      </Card>
      <Group>
        <Fact icon={needsIcon(exercise)} label="You need" value={needs(exercise)} />
        <Fact icon="muscle" label="Works" value={muscleList(exercise.muscles)} />
        <Fact icon="eye" label="Watch for" value={exercise.cue} />
      </Group>
      <Card>
        <View style={styles.steps}>
          <Text variant="title" accessibilityRole="header">
            How to do it
          </Text>
          {exercise.steps.map((step, i) => (
            <View key={step} style={styles.step} accessible>
              <View style={[styles.number, { backgroundColor: colors.raised }]}>
                <Text variant="caption" allowFontScaling={false} style={styles.digit}>
                  {i + 1}
                </Text>
              </View>
              <Text style={styles.stepText}>{step}</Text>
            </View>
          ))}
        </View>
      </Card>
    </ScrollView>
  );
}

function Fact({ icon, label, value }: { icon: IconName; label: string; value: string }) {
  const { colors } = useTheme();
  return (
    <View accessible style={styles.fact}>
      <Icon name={icon} color={colors.text} />
      <View style={styles.factText}>
        <Text variant="caption" tone="muted">
          {label}
        </Text>
        <Text>{value}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  content: { paddingTop: 8, gap: GAP },
  fact: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    padding: GUTTER,
    paddingVertical: 12,
  },
  factText: { flex: 1, gap: 2 },
  steps: { padding: GUTTER, gap: 16 },
  step: { flexDirection: 'row', gap: 12 },
  number: {
    width: 26,
    height: 26,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  digit: { fontFamily: SANS_MEDIUM },
  stepText: { flex: 1 },
});
