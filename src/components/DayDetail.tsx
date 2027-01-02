import React from 'react';
import { StyleSheet, View } from 'react-native';
import { addDays, dayName, type DateKey } from '@/data/dates';
import { daysOf, planWorkout, type Day, type History, type Plan } from '@/data/schedule';
import { lengthOf, workoutById } from '@/data/workouts';
import { GUTTER } from '@/theme/tokens';
import { Button } from './Button';
import { Card } from './Card';
import { Text } from './Text';

type Props = {
  day: Day;
  plan: Plan;
  history: History;
  today: DateKey;
  onOpen: (workoutId: string) => void;
  onChange: () => void;
  /** Him doing the day's first exercise. */
  picture?: React.ReactNode;
};

/** "tomorrow", or "on Friday". */
function when(date: DateKey, today: DateKey): string {
  const name = dayName(date, today);
  return name === 'Today' || name === 'Tomorrow' ? name.toLowerCase() : `on ${name}`;
}

/** What one day of the plan holds, and what can be done with it. */
export function DayDetail({ day, plan, history, today, onOpen, onChange, picture }: Props) {
  const { date, kind, workouts } = day;
  const ahead = date >= today && kind !== 'done';
  const names = workouts.map(id => workoutById(id).name).join(', ');

  const next = daysOf(plan, history, today, today, addDays(date > today ? date : today, 14)).find(
    d => d.kind === 'training' && d.date > date,
  );
  const nextText = next
    ? `Next: ${workoutById(next.workouts[0]).name}, ${when(next.date, today)}.`
    : '';

  const [title, text] = {
    training: [names, kind === 'training' ? lengthOf(planWorkout(workouts[0], plan.answers)) : ''],
    done: [names, `Done. ${date === today ? nextText : ''}`],
    missed: ['Missed', 'Its workout moved to your next training day.'],
    rest: ['Rest day', date >= today ? nextText : ''],
    none: ['Nothing planned', 'Your plan started later.'],
  }[kind];

  return (
    <Card>
      {picture}
      <View style={styles.detail}>
        <Text tone="muted">{dayName(date, today)}</Text>
        <Text variant="display" accessibilityRole="header">
          {title}
        </Text>
        {text ? (
          <Text tone="muted" style={styles.words}>
            {text}
          </Text>
        ) : null}
        {ahead ? (
          <View style={styles.buttons}>
            {kind === 'training' ? (
              <Button label="View workout" onPress={() => onOpen(workouts[0])} testID="open-next" />
            ) : null}
            <Button quiet label="Change this day" onPress={onChange} testID="change-day" />
          </View>
        ) : null}
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  detail: { padding: GUTTER },
  words: { marginTop: 4 },
  buttons: { marginTop: 20, gap: 8 },
});
