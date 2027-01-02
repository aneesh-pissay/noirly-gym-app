import React, { useEffect, useMemo, useState } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import { useIsFocused, useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { addDays, dayName, weekOf, type DateKey } from '@/data/dates';
import { exerciseById } from '@/data/exercises';
import { daysOf, planWorkout, type Plan } from '@/data/schedule';
import { coverFor, minutesFor } from '@/data/workouts';
import type { Routes } from '@/navigation/types';
import { useSchedule } from '@/storage/schedule';
import { GAP, GUTTER } from '@/theme/tokens';
import { Card, Group } from './Card';
import { Week, WeekdayNames } from './DayCells';
import { DayDetail } from './DayDetail';
import { Stage } from './ExercisePicture';
import { Ring } from './Ring';
import { Row } from './Row';
import { Text } from './Text';

const COMING = 5;

/** Today once the questions are answered: this week, the picked day and what comes after it. */
export function MyPlan({ plan, today }: { plan: Plan; today: DateKey }) {
  const history = useSchedule(s => s.history);
  const navigation = useNavigation<NativeStackNavigationProp<Routes>>();
  const focused = useIsFocused();
  const { width, height } = useWindowDimensions();
  const [selected, setSelected] = useState(today);
  useEffect(() => setSelected(today), [today]);

  const days = useMemo(
    () => daysOf(plan, history, today, weekOf(today)[0], addDays(today, 35)),
    [plan, history, today],
  );
  const week = days.slice(0, 7);
  const done = week.filter(d => d.kind === 'done').length;
  const all = done + week.filter(d => d.kind === 'training').length;
  const day = days.find(d => d.date === selected) ?? days[0];
  const coming = days.filter(d => d.kind === 'training' && d.date > today).slice(0, COMING);
  const open = (id: string) => navigation.navigate('Workout', { id, fitted: true });

  return (
    <View style={styles.cards}>
      <Card>
        <View style={styles.week}>
          <View style={styles.head}>
            <View style={styles.words} accessible>
              <Text variant="title">This week</Text>
              <Text tone="muted">
                {all === 0 ? 'No training days left' : `${done} of ${all} done`}
              </Text>
            </View>
            <View importantForAccessibility="no-hide-descendants">
              <Ring value={all === 0 ? 0 : done / all} size={60} stroke={7}>
                <Text variant="title" allowFontScaling={false}>
                  {done}
                </Text>
              </Ring>
            </View>
          </View>
          <WeekdayNames />
          <Week days={week} today={today} selected={day.date} onSelect={setSelected} />
        </View>
      </Card>
      <DayDetail
        day={day}
        plan={plan}
        history={history}
        today={today}
        onOpen={open}
        onChange={() => navigation.navigate('Day', { date: day.date })}
        picture={
          day.workouts.length > 0 ? (
            <Stage
              exercise={exerciseById(coverFor(planWorkout(day.workouts[0], plan.answers)))}
              height={Math.min(width * 0.72, height * 0.3)}
              active={focused}
            />
          ) : null
        }
      />
      <View>
        <Text variant="title" accessibilityRole="header" style={styles.header}>
          Coming up
        </Text>
        <Group pictures>
          {coming.map(d => {
            const w = planWorkout(d.workouts[0], plan.answers);
            return (
              <Row
                key={d.date}
                picture={exerciseById(coverFor(w))}
                title={w.name}
                detail={`${dayName(d.date, today)}, about ${minutesFor(w)} min`}
                onPress={() => open(w.id)}
              />
            );
          })}
        </Group>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  cards: { gap: GAP },
  week: { padding: GUTTER, paddingHorizontal: GUTTER - 4, gap: 4 },
  head: { flexDirection: 'row', alignItems: 'center', gap: 16, padding: 4, paddingTop: 0 },
  words: { flex: 1, gap: 2 },
  header: { paddingHorizontal: GUTTER, paddingTop: 12, paddingBottom: 8 },
});
