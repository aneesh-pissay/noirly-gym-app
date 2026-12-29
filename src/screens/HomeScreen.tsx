import React, { useLayoutEffect, useState } from 'react';
import { ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useIsFocused } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button } from '@/components/Button';
import { Stage } from '@/components/ExercisePicture';
import { LevelSwitch } from '@/components/LevelSwitch';
import { MyPlan } from '@/components/MyPlan';
import { Press } from '@/components/Press';
import { Hairline, Row } from '@/components/Row';
import { Text } from '@/components/Text';
import { TypePicker } from '@/components/TypePicker';
import { BuildLine, UpdateNotice } from '@/components/UpdateNotice';
import { exerciseById } from '@/data/exercises';
import { startAnswers } from '@/data/schedule';
import {
  coverFor,
  lengthOf,
  levelInfo,
  planFor,
  workoutsFor,
  type Workout,
  type WorkoutType,
} from '@/data/workouts';
import { useToday } from '@/hooks/useToday';
import type { ScreenProps } from '@/navigation/types';
import { useReminders } from '@/services/reminders';
import { usePlan } from '@/storage/plan';
import { useSchedule } from '@/storage/schedule';
import { GUTTER, TOUCH } from '@/theme/tokens';

export function HomeScreen({ navigation }: ScreenProps<'Home'>) {
  const level = usePlan(s => s.level) ?? 'beginner';
  const nextIndex = usePlan(s => s.next[level] ?? 0);
  const setLevel = usePlan(s => s.setLevel);
  const plan = useSchedule(s => s.plan);
  const today = useToday();
  useReminders(today);
  const [type, setType] = useState<WorkoutType | null>(null);
  const focused = useIsFocused();
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();

  useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <Press onPress={() => navigation.navigate('Exercises')} style={styles.headerLink}>
          <Text variant="strong" maxFontSizeMultiplier={1.3}>
            All exercises
          </Text>
        </Press>
      ),
    });
  }, [navigation]);

  const workouts = type ? workoutsFor(level, type) : planFor(level);
  const next = (type ? null : workouts[nextIndex]) ?? workouts[0];
  const others = workouts.filter(w => w !== next);
  const open = (w: Workout) => navigation.navigate('Workout', { id: w.id });

  const browse = (
    <>
      {type ? null : (
        <View style={styles.prompt}>
          <View style={styles.words}>
            <Text variant="strong">Plan your week</Text>
            <Text variant="caption" tone="muted">
              Answer a few questions and get a calendar with a workout for each training day.
            </Text>
          </View>
          <Button
            quiet
            label="Start"
            testID="make-plan"
            onPress={() =>
              navigation.navigate('Question', { step: 0, answers: startAnswers(level) })
            }
          />
        </View>
      )}
      <View style={styles.stage}>
        <Stage
          exercise={exerciseById(coverFor(next))}
          height={Math.min(width * 0.86, height * 0.4)}
          active={focused}
        />
      </View>
      <View style={styles.next}>
        <Text tone="muted">{type ? `${levelInfo(level).name} workout` : 'Next workout'}</Text>
        <Text variant="display" accessibilityRole="header">
          {next.name}
        </Text>
        <Text tone="muted" style={styles.length}>
          {lengthOf(next)}
        </Text>
        <Button label="View workout" onPress={() => open(next)} testID="open-next" />
      </View>
      {others.length > 0 ? (
        <View style={styles.section}>
          <Text variant="title" accessibilityRole="header">
            {type ? 'More like this' : 'After that'}
          </Text>
          {type ? null : (
            <Text variant="caption" tone="muted">
              Train {levelInfo(level).week}.
            </Text>
          )}
        </View>
      ) : null}
      {others.map((w, i) => (
        <React.Fragment key={w.id}>
          {i > 0 ? <Hairline /> : null}
          <Row
            picture={exerciseById(coverFor(w))}
            title={w.name}
            detail={lengthOf(w)}
            onPress={() => open(w)}
          />
        </React.Fragment>
      ))}
    </>
  );

  return (
    <ScrollView contentContainerStyle={{ paddingTop: 8, paddingBottom: insets.bottom + 24 }}>
      <UpdateNotice />
      {/* A plan has its own level, so there the switch is only for looking at other workouts. */}
      {plan ? null : <LevelSwitch value={level} onChange={setLevel} />}
      <View style={plan ? undefined : styles.types}>
        <TypePicker value={type} onChange={setType} />
      </View>
      {plan && type ? (
        <View style={styles.types}>
          <LevelSwitch value={level} onChange={setLevel} />
        </View>
      ) : null}
      {plan && !type ? <MyPlan plan={plan} today={today} /> : browse}
      <BuildLine />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  headerLink: { minHeight: TOUCH, justifyContent: 'center', paddingHorizontal: 4 },
  types: { marginTop: 12 },
  prompt: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    paddingHorizontal: GUTTER,
    paddingTop: 16,
  },
  words: { flex: 1 },
  stage: { marginTop: 12 },
  next: { paddingHorizontal: GUTTER, paddingTop: 16 },
  length: { marginTop: 4, marginBottom: 20 },
  section: { paddingHorizontal: GUTTER, paddingTop: 32, paddingBottom: 8, gap: 2 },
});
