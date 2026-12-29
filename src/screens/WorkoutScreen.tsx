import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Button } from '@/components/Button';
import { Footer } from '@/components/Footer';
import { Hairline, Row } from '@/components/Row';
import { Text } from '@/components/Text';
import { exerciseById } from '@/data/exercises';
import { minutesFor, repsText, restFor, setsText } from '@/data/workouts';
import { warmUpFor, warmUpMinutes } from '@/data/warmup';
import { useWorkout } from '@/hooks/useWorkout';
import type { ScreenProps } from '@/navigation/types';
import { useSettings } from '@/storage/settings';
import { GUTTER } from '@/theme/tokens';

export function WorkoutScreen({ navigation, route }: ScreenProps<'Workout'>) {
  const workout = useWorkout(route.params);
  const warmUp = useSettings(s => s.warmUp);
  const moves = warmUp ? warmUpFor(workout) : [];
  const noWeights = workout.exercises.every(id => exerciseById(id).bodyweight);
  return (
    <View style={styles.screen}>
      <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
        <View style={styles.intro}>
          <Text>
            About {minutesFor(workout)} minutes, resting {restFor(workout)} seconds between sets.
          </Text>
          <Text tone="muted">
            {noWeights
              ? 'You only need the floor. Slow down if the reps feel easy.'
              : 'Pick a weight that leaves you about 2 reps short of your limit on each set.'}
          </Text>
        </View>
        {workout.exercises.map((id, i) => {
          const exercise = exerciseById(id);
          return (
            <React.Fragment key={id}>
              {i > 0 ? <Hairline /> : null}
              <Row
                picture={exercise}
                title={exercise.name}
                detail={setsText(exercise, workout)}
                onPress={() => navigation.navigate('Exercise', { id })}
              />
            </React.Fragment>
          );
        })}
        {warmUp ? (
          <View style={styles.section}>
            <Text variant="title" accessibilityRole="header">
              Warm-up
            </Text>
            <Text variant="caption" tone="muted">
              Comes first and takes about {warmUpMinutes(moves)} minutes. You can skip it.
            </Text>
          </View>
        ) : null}
        {moves.map((id, i) => {
          const move = exerciseById(id);
          return (
            <React.Fragment key={id}>
              {i > 0 ? <Hairline /> : null}
              <Row
                picture={move}
                title={move.name}
                detail={repsText(move, workout)}
                onPress={() => navigation.navigate('Exercise', { id })}
              />
            </React.Fragment>
          );
        })}
      </ScrollView>
      <Footer>
        <Button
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
  content: { paddingBottom: 16 },
  section: { paddingHorizontal: GUTTER, paddingTop: 32, paddingBottom: 8, gap: 2 },
  intro: { paddingHorizontal: GUTTER, paddingTop: 8, paddingBottom: 16, gap: 8 },
});
