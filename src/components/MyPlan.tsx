import React, { useEffect, useMemo, useState } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import { useIsFocused, useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { addDays, dayName, monthName, weekOf, type DateKey } from '@/data/dates';
import { exerciseById } from '@/data/exercises';
import { daysOf, planWorkout, type Plan } from '@/data/schedule';
import { coverFor, minutesFor } from '@/data/workouts';
import type { Routes } from '@/navigation/types';
import { useSchedule } from '@/storage/schedule';
import { GUTTER, TOUCH } from '@/theme/tokens';
import { Week, WeekdayNames } from './DayCells';
import { DayDetail } from './DayDetail';
import { Stage } from './ExercisePicture';
import { Press } from './Press';
import { Hairline, Row } from './Row';
import { Text } from './Text';

const COMING = 5;

/** Home once the questions are answered: this week, the picked day and what comes after it. */
export function MyPlan({ plan, today }: { plan: Plan; today: DateKey }) {
  const history = useSchedule(s => s.history);
  const navigation = useNavigation<NativeStackNavigationProp<Routes>>();
  const focused = useIsFocused();
  const { width, height } = useWindowDimensions();
  const [selected, setSelected] = useState(today);
  useEffect(() => setSelected(today), [today]);

  const week = weekOf(today);
  const days = useMemo(
    () => daysOf(plan, history, today, weekOf(today)[0], addDays(today, 35)),
    [plan, history, today],
  );
  const day = days.find(d => d.date === selected) ?? days[0];
  const coming = days.filter(d => d.kind === 'training' && d.date > today).slice(0, COMING);
  const open = (id: string) => navigation.navigate('Workout', { id, fitted: true });

  return (
    <>
      <View style={styles.week}>
        <View style={styles.head}>
          <Text variant="title" accessibilityRole="header">
            {monthName(selected.slice(0, 7))}
          </Text>
          <Press
            testID="open-calendar"
            onPress={() => navigation.navigate('Calendar')}
            style={styles.link}
          >
            <Text variant="strong">Calendar</Text>
          </Press>
        </View>
        <WeekdayNames />
        <Week
          days={days.slice(0, week.length)}
          today={today}
          selected={day.date}
          onSelect={setSelected}
        />
      </View>
      {day.workouts.length > 0 ? (
        <View style={styles.stage}>
          <Stage
            exercise={exerciseById(coverFor(planWorkout(day.workouts[0], plan.answers)))}
            height={Math.min(width * 0.8, height * 0.34)}
            active={focused}
          />
        </View>
      ) : null}
      <DayDetail
        day={day}
        plan={plan}
        history={history}
        today={today}
        onOpen={open}
        onChange={() => navigation.navigate('Day', { date: day.date })}
      />
      <View style={styles.section}>
        <Text variant="title" accessibilityRole="header">
          Coming up
        </Text>
      </View>
      {coming.map((d, i) => {
        const w = planWorkout(d.workouts[0], plan.answers);
        return (
          <React.Fragment key={d.date}>
            {i > 0 ? <Hairline /> : null}
            <Row
              picture={exerciseById(coverFor(w))}
              title={w.name}
              detail={`${dayName(d.date, today)}, about ${minutesFor(w)} min`}
              onPress={() => open(w.id)}
            />
          </React.Fragment>
        );
      })}
    </>
  );
}

const styles = StyleSheet.create({
  week: { paddingHorizontal: GUTTER, paddingTop: 8, gap: 4 },
  head: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  link: { minHeight: TOUCH, justifyContent: 'center', paddingLeft: 16 },
  stage: { marginTop: 12 },
  section: { paddingHorizontal: GUTTER, paddingTop: 32, paddingBottom: 8 },
});
