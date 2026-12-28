import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Button } from '@/components/Button';
import { Footer } from '@/components/Footer';
import { Hairline, Row } from '@/components/Row';
import { Text } from '@/components/Text';
import { exerciseById } from '@/data/exercises';
import { levelInfo, minutesFor, setsText, workoutById } from '@/data/workouts';
import type { ScreenProps } from '@/navigation/types';
import { GUTTER } from '@/theme/tokens';

export function WorkoutScreen({ navigation, route }: ScreenProps<'Workout'>) {
  const workout = workoutById(route.params.id);
  const { restSec } = levelInfo(workout.level);
  return (
    <View style={styles.screen}>
      <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
        <View style={styles.intro}>
          <Text>
            About {minutesFor(workout)} minutes, resting {restSec} seconds between sets.
          </Text>
          <Text tone="muted">
            Pick a weight that leaves you about 2 reps short of your limit on each set.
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
                detail={setsText(exercise, workout.level)}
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
          onPress={() => navigation.navigate('Player', { id: workout.id })}
        />
      </Footer>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { paddingBottom: 16 },
  intro: { paddingHorizontal: GUTTER, paddingTop: 8, paddingBottom: 16, gap: 8 },
});
