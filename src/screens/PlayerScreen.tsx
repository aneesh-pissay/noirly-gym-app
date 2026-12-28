import React, { useCallback, useEffect, useState } from 'react';
import { Alert, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { usePreventRemove } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button } from '@/components/Button';
import { Stage } from '@/components/ExercisePicture';
import { Footer } from '@/components/Footer';
import { Icon } from '@/components/Icon';
import { Press } from '@/components/Press';
import { Text } from '@/components/Text';
import { exerciseById } from '@/data/exercises';
import { clock, endRest, finishSet, skipExercise, START, type Session } from '@/data/session';
import { levelInfo, repsText, workoutById } from '@/data/workouts';
import type { ScreenProps } from '@/navigation/types';
import { haptics } from '@/services/haptics';
import { usePlan } from '@/storage/plan';
import { DarkScreen, useTheme } from '@/theme/theme';
import { GUTTER, TOUCH } from '@/theme/tokens';

const EXTRA_REST_SEC = 15;

export function PlayerScreen(props: ScreenProps<'Player'>) {
  return (
    <DarkScreen>
      <Player {...props} />
    </DarkScreen>
  );
}

/** Seconds left until `endsAt`. Reads the clock, so it stays right after the app was away. */
function useSecondsLeft(endsAt: number | null, onEnd: () => void): number {
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    if (endsAt === null) {
      return;
    }
    setNow(Date.now());
    const id = setInterval(() => {
      setNow(Date.now());
      if (Date.now() >= endsAt) {
        clearInterval(id);
        onEnd();
      }
    }, 250);
    return () => clearInterval(id);
  }, [endsAt, onEnd]);
  return endsAt === null ? 0 : (endsAt - now) / 1000;
}

function Player({ navigation, route }: ScreenProps<'Player'>) {
  const workout = workoutById(route.params.id);
  const { sets, restSec } = levelInfo(workout.level);
  const count = workout.exercises.length;
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const finish = usePlan(s => s.finish);

  const [session, setSession] = useState<Session>(START);
  const [restEndsAt, setRestEndsAt] = useState<number | null>(null);
  const [startedAt] = useState(Date.now);
  const [minutes, setMinutes] = useState(0);

  const go = (next: Session) => {
    setSession(next);
    setRestEndsAt(next.phase === 'rest' ? Date.now() + restSec * 1000 : null);
    if (next.phase === 'done') {
      setMinutes(Math.max(1, Math.round((Date.now() - startedAt) / 60000)));
      if (next.setsDone > 0) {
        finish(workout.level, workout.id);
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

  if (session.phase === 'done') {
    const all = session.setsDone === count * sets;
    return (
      <View style={[styles.screen, { backgroundColor: colors.background }]}>
        <View style={styles.done}>
          <Icon name="check" color={colors.accent} size={56} />
          <Text variant="display" accessibilityRole="header">
            {all ? 'Workout done' : 'Workout ended'}
          </Text>
          <Text tone="muted" style={styles.center}>
            {session.setsDone} of {count * sets} sets in {minutes}{' '}
            {minutes === 1 ? 'minute' : 'minutes'}.
          </Text>
        </View>
        <Footer>
          <Button
            label="Back to workouts"
            testID="finish"
            onPress={() => navigation.popTo('Home')}
          />
        </Footer>
      </View>
    );
  }

  const exercise = exerciseById(workout.exercises[session.exercise]);
  const resting = session.phase === 'rest';

  return (
    <View style={[styles.screen, { backgroundColor: colors.background, paddingTop: insets.top }]}>
      <View style={styles.top}>
        <Press
          accessibilityLabel="End workout"
          onPress={() => navigation.goBack()}
          style={styles.close}
        >
          <Icon name="close" color={colors.text} />
        </Press>
        <Text tone="muted" maxFontSizeMultiplier={1.3}>
          Exercise {session.exercise + 1} of {count}
        </Text>
        <View style={styles.close} />
      </View>
      <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
        <Stage exercise={exercise} height={Math.min(width, height * 0.42)} />
        {resting ? (
          <View style={styles.text}>
            <Text tone="muted">Rest</Text>
            <Text
              variant="timer"
              style={styles.digits}
              maxFontSizeMultiplier={1.2}
              accessibilityLabel={`${Math.ceil(left)} seconds of rest left`}
            >
              {clock(left)}
            </Text>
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
              {repsText(exercise, workout.level)}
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
            <Button label="Start next set" onPress={lift} testID="skip-rest" />
            <Button
              quiet
              label={`Add ${EXTRA_REST_SEC} seconds`}
              onPress={() => setRestEndsAt(t => (t ?? Date.now()) + EXTRA_REST_SEC * 1000)}
            />
          </>
        ) : (
          <>
            <Button
              label="Set done"
              testID="set-done"
              onPress={() => {
                haptics.tick();
                go(finishSet(session, count, sets));
              }}
            />
            <Button
              quiet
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
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  close: { width: TOUCH + 8, height: TOUCH, alignItems: 'center', justifyContent: 'center' },
  content: { paddingBottom: 16 },
  text: { alignItems: 'center', paddingHorizontal: GUTTER, paddingTop: 16, gap: 4 },
  center: { textAlign: 'center' },
  cue: { marginTop: 8 },
  digits: { fontVariant: ['tabular-nums'] },
  done: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: GUTTER,
    gap: 8,
  },
});
