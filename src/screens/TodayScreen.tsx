import React, { useLayoutEffect } from 'react';
import { ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useIsFocused } from '@react-navigation/native';
import { Button } from '@/components/Button';
import { Card, Group } from '@/components/Card';
import { Stage } from '@/components/ExercisePicture';
import { MyPlan } from '@/components/MyPlan';
import { PlanPrompt } from '@/components/PlanPrompt';
import { Row } from '@/components/Row';
import { Text } from '@/components/Text';
import { UpdateNotice } from '@/components/UpdateNotice';
import { longDate } from '@/data/dates';
import { exerciseById } from '@/data/exercises';
import { coverFor, lengthOf, levelInfo, planFor, type Workout } from '@/data/workouts';
import { useToday } from '@/hooks/useToday';
import type { TabProps } from '@/navigation/types';
import { useReminders } from '@/services/reminders';
import { usePlan } from '@/storage/plan';
import { useSchedule } from '@/storage/schedule';
import { GAP, GUTTER } from '@/theme/tokens';

export function TodayScreen({ navigation }: TabProps<'Today'>) {
  const level = usePlan(s => s.level) ?? 'beginner';
  const nextIndex = usePlan(s => s.next[level] ?? 0);
  const plan = useSchedule(s => s.plan);
  const today = useToday();
  useReminders(today);
  const focused = useIsFocused();
  const { width, height } = useWindowDimensions();

  useLayoutEffect(() => {
    navigation.setOptions({ headerTitle: longDate(today) });
  }, [navigation, today]);

  if (plan) {
    return (
      <ScrollView contentContainerStyle={styles.content}>
        <UpdateNotice />
        <MyPlan plan={plan} today={today} />
      </ScrollView>
    );
  }

  const workouts = planFor(level);
  const next = workouts[nextIndex] ?? workouts[0];
  const open = (w: Workout) => navigation.navigate('Workout', { id: w.id });
  return (
    <ScrollView contentContainerStyle={styles.content}>
      <UpdateNotice />
      <Card>
        <Stage
          exercise={exerciseById(coverFor(next))}
          height={Math.min(width * 0.8, height * 0.34)}
          active={focused}
        />
        <View style={styles.next}>
          <Text tone="muted">Next workout</Text>
          <Text variant="display" accessibilityRole="header">
            {next.name}
          </Text>
          <Text tone="muted" style={styles.length}>
            {lengthOf(next)}
          </Text>
          <Button label="View workout" onPress={() => open(next)} testID="open-next" />
        </View>
      </Card>
      <PlanPrompt />
      <View>
        <View style={styles.section}>
          <Text variant="title" accessibilityRole="header">
            After that
          </Text>
          <Text variant="caption" tone="muted">
            Train {levelInfo(level).week}.
          </Text>
        </View>
        <Group pictures>
          {workouts
            .filter(w => w !== next)
            .map(w => (
              <Row
                key={w.id}
                picture={exerciseById(coverFor(w))}
                title={w.name}
                detail={lengthOf(w)}
                onPress={() => open(w)}
              />
            ))}
        </Group>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { paddingTop: 8, paddingBottom: 24, gap: GAP },
  next: { padding: GUTTER },
  length: { marginTop: 4, marginBottom: 20 },
  section: { paddingHorizontal: GUTTER, paddingTop: 12, paddingBottom: 8, gap: 2 },
});
