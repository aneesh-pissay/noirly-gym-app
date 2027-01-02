import React, { useCallback, useState } from 'react';
import { Alert, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { usePreventRemove } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button } from '@/components/Button';
import { Stage } from '@/components/ExercisePicture';
import { Footer } from '@/components/Footer';
import { Icon } from '@/components/Icon';
import { PlayerTop } from '@/components/PlayerTop';
import { Text } from '@/components/Text';
import { WarmUp } from '@/components/WarmUp';
import { Countdown } from '@/components/Countdown';
import { Ring } from '@/components/Ring';
import { exerciseById } from '@/data/exercises';
import { endRest, finishSet, skipExercise, START, type Session } from '@/data/session';
import { warmUpFor } from '@/data/warmup';
import { repsText, restFor, setsFor } from '@/data/workouts';
import { useSecondsLeft } from '@/hooks/useSecondsLeft';
import { useWorkout } from '@/hooks/useWorkout';
import type { ScreenProps } from '@/navigation/types';
import { haptics } from '@/services/haptics';
import { usePlan } from '@/storage/plan';
import { useSchedule } from '@/storage/schedule';
import { useSettings } from '@/storage/settings';
import { useTheme } from '@/theme/theme';
import { GUTTER } from '@/theme/tokens';

const EXTRA_REST_SEC = 15;

export function PlayerScreen({ navigation, route }: ScreenProps<'Player'>) {
  const workout = useWorkout(route.params);
  const sets = setsFor(workout);
  const restSec = restFor(workout);
  const count = workout.exercises.length;
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const finish = usePlan(s => s.finish);
  const finishDay = useSchedule(s => s.finish);

  const warmUp = useSettings(s => s.warmUp);
  const [warm, setWarm] = useState(!warmUp);
  const [session, setSession] = useState<Session>(START);
  const [restTotal, setRestTotal] = useState(restSec);
  const [restEndsAt, setRestEndsAt] = useState<number | null>(null);
  const [startedAt] = useState(Date.now);
  const [minutes, setMinutes] = useState(0);

  const go = (next: Session) => {
    setSession(next);
    setRestTotal(restSec);
    setRestEndsAt(next.phase === 'rest' ? Date.now() + restSec * 1000 : null);
    if (next.phase === 'done') {
      setMinutes(Math.max(1, Math.round((Date.now() - startedAt) / 60000)));
      if (next.setsDone > 0) {
        finish(workout.level, workout.id);
        finishDay(workout.id);
        haptics.success();
      }
    }
  };
  const lift = useCallback(() => {
    setSession(endRest);
    setRestEndsAt(null);
  }, []);
  const restOver = useCallback(() => {
    haptics.timerDone();
    lift();
  }, [lift]);
  const left = useSecondsLeft(restEndsAt, restOver);

  // Leaving is only worth a question once something would be lost.
  usePreventRemove(session.phase !== 'done' && session.setsDone > 0, ({ data }) => {
    Alert.alert('End this workout?', 'Your place in it will not be saved.', [
      { text: 'Keep going', style: 'cancel' },
      {
        text: 'End workout',
        style: 'destructive',
        onPress: () => navigation.dispatch(data.action),
      },
    ]);
  });

  if (!warm) {
    return (
      <WarmUp
        moves={warmUpFor(workout)}
        onDone={() => setWarm(true)}
        onClose={() => navigation.goBack()}
      />
    );
  }

  if (session.phase === 'done') {
    const all = session.setsDone === count * sets;
    return (
      <View style={[styles.screen, { backgroundColor: colors.surface }]}>
        <View style={styles.done}>
          <Ring value={session.setsDone / (count * sets)} size={148} stroke={12}>
            <Icon name="check" color={colors.text} size={60} />
          </Ring>
          <Text variant="display" style={styles.ended} accessibilityRole="header">
            {all ? 'Workout done' : 'Workout ended'}
          </Text>
          <Text tone="muted" style={styles.center}>
            {session.setsDone} of {count * sets} sets in {minutes}{' '}
            {minutes === 1 ? 'minute' : 'minutes'}.
          </Text>
        </View>
        <Footer>
          <Button label="Done" testID="finish" onPress={() => navigation.popTo('Tabs')} />
        </Footer>
      </View>
    );
  }

  const exercise = exerciseById(workout.exercises[session.exercise]);
  const resting = session.phase === 'rest';

  return (
    <View style={[styles.screen, { backgroundColor: colors.surface, paddingTop: insets.top }]}>
      <PlayerTop
        place={`Exercise ${session.exercise + 1} of ${count}`}
        count={count}
        at={session.exercise}
        onClose={() => navigation.goBack()}
      />
      <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
        <Stage exercise={exercise} height={Math.min(width, height * (resting ? 0.32 : 0.42))} />
        {resting ? (
          <View style={styles.text}>
            <Text tone="muted">Rest</Text>
            <Countdown left={left} total={restTotal} label="seconds of rest left" />
            <Text style={styles.center}>
              Next: {exercise.name}, set {session.set} of {sets}
            </Text>
          </View>
        ) : (
          <View style={styles.text}>
            <Text variant="display" style={styles.center} accessibilityRole="header">
              {exercise.name}
            </Text>
            <Text variant="title" style={styles.center}>
              {repsText(exercise, workout)}
            </Text>
            <Text tone="muted">
              Set {session.set} of {sets}
            </Text>
            <Text tone="muted" style={[styles.center, styles.cue]}>
              {exercise.cue}
            </Text>
          </View>
        )}
      </ScrollView>
      <Footer>
        {resting ? (
          <>
            <Button icon="play" label="Start next set" onPress={lift} testID="skip-rest" />
            <Button
              quiet
              icon="plus"
              label={`Add ${EXTRA_REST_SEC} seconds`}
              onPress={() => {
                setRestTotal(t => t + EXTRA_REST_SEC);
                setRestEndsAt(t => (t ?? Date.now()) + EXTRA_REST_SEC * 1000);
              }}
            />
          </>
        ) : (
          <>
            <Button
              icon="check"
              label="Set done"
              testID="set-done"
              onPress={() => {
                haptics.tick();
                go(finishSet(session, count, sets));
              }}
            />
            <Button
              quiet
              icon="skip"
              label={session.exercise + 1 < count ? 'Skip exercise' : 'Finish early'}
              testID="skip"
              onPress={() => go(skipExercise(session, count))}
            />
          </>
        )}
      </Footer>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { paddingBottom: 16 },
  text: { alignItems: 'center', paddingHorizontal: GUTTER, paddingTop: 16, gap: 4 },
  center: { textAlign: 'center' },
  cue: { marginTop: 8 },
  ended: { marginTop: 16 },
  done: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: GUTTER,
    gap: 8,
  },
});
