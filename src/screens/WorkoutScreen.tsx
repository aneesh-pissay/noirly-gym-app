import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Button } from '@/components/Button';
import { Group } from '@/components/Card';
import { Footer } from '@/components/Footer';
import { Row } from '@/components/Row';
import { Stats } from '@/components/Stats';
import { Text } from '@/components/Text';
import { exerciseById } from '@/data/exercises';
import { minutesFor, repsText, restFor, setsFor, setsText } from '@/data/workouts';
import { warmUpFor, warmUpMinutes } from '@/data/warmup';
import { useWorkout } from '@/hooks/useWorkout';
import type { ScreenProps } from '@/navigation/types';
import { useSettings } from '@/storage/settings';
import { GUTTER } from '@/theme/tokens';

export function WorkoutScreen({ navigation, route }: ScreenProps<'Workout'>) {
  const workout = useWorkout(route.params);
  const warmUp = useSettings(s => s.warmUp);
  const moves = warmUpFor(workout);
  const noWeights = workout.exercises.every(id => exerciseById(id).bodyweight);
  const row = (id: string, detail: string) => (
    <Row
      key={id}
      picture={exerciseById(id)}
      title={exerciseById(id).name}
      detail={detail}
      onPress={() => navigation.navigate('Exercise', { id })}
    />
  );
  return (
    <View style={styles.screen}>
      <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
        <Stats
          items={[
            { icon: 'clock', value: minutesFor(workout), label: 'minutes' },
            { icon: 'repeat', value: workout.exercises.length * setsFor(workout), label: 'sets' },
            { icon: 'rest', value: restFor(workout), label: 'seconds rest' },
          ]}
        />
        <Text tone="muted" style={styles.advice}>
          {noWeights
            ? 'You only need the floor. Slow down if the reps feel easy.'
            : 'Pick a weight that leaves you about 2 reps short of your limit on each set.'}
        </Text>
        <Group pictures>
          {workout.exercises.map(id => row(id, setsText(exerciseById(id), workout)))}
        </Group>
        {warmUp ? (
          <>
            <View style={styles.section}>
              <Text variant="title" accessibilityRole="header">
                Warm-up
              </Text>
              <Text variant="caption" tone="muted">
                Comes first and takes about {warmUpMinutes(moves)} minutes. You can skip it.
              </Text>
            </View>
            <Group pictures>{moves.map(id => row(id, repsText(exerciseById(id), workout)))}</Group>
          </>
        ) : null}
      </ScrollView>
      <Footer>
        <Button
          icon="play"
          label="Start workout"
          testID="start"
          onPress={() => navigation.navigate('Player', route.params)}
        />
      </Footer>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { paddingTop: 8, paddingBottom: 24 },
  advice: { paddingHorizontal: GUTTER, paddingVertical: 16 },
  section: { paddingHorizontal: GUTTER, paddingTop: 24, paddingBottom: 8, gap: 2 },
});
