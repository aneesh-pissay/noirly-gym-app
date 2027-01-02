import React, { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Card } from '@/components/Card';
import { Mark, Week, WeekdayNames } from '@/components/DayCells';
import { DayDetail } from '@/components/DayDetail';
import { Icon } from '@/components/Icon';
import { Press } from '@/components/Press';
import { PlanPrompt } from '@/components/PlanPrompt';
import { Stats } from '@/components/Stats';
import { Text } from '@/components/Text';
import { addMonths, monthName, monthWeeks } from '@/data/dates';
import { daysOf, startAnswers, type Plan } from '@/data/schedule';
import { useToday } from '@/hooks/useToday';
import type { TabProps } from '@/navigation/types';
import { useSchedule } from '@/storage/schedule';
import { useTheme } from '@/theme/theme';
import { GAP, GUTTER, TOUCH } from '@/theme/tokens';

const MONTHS_AHEAD = 6;

/** Without a plan the calendar only shows what was done. */
const NO_PLAN: Plan = {
  answers: { ...startAnswers('beginner'), days: [] },
  since: '9999-12-31',
  position: 0,
  changes: {},
};

export function CalendarScreen({ navigation }: TabProps<'Calendar'>) {
  const saved = useSchedule(s => s.plan);
  const plan = saved ?? NO_PLAN;
  const history = useSchedule(s => s.history);
  const today = useToday();
  const { colors } = useTheme();
  const [selected, setSelected] = useState(today);
  const [month, setMonth] = useState(today.slice(0, 7));

  const weeks = useMemo(() => {
    const rows = monthWeeks(month);
    const dates = rows.flat().filter(d => d !== null);
    const days = daysOf(plan, history, today, dates[0], dates[dates.length - 1]);
    return rows.map(row => row.map(date => days.find(d => d.date === date) ?? null));
  }, [plan, history, today, month]);

  const day = daysOf(plan, history, today, selected, selected)[0];
  const inMonth = Object.keys(history)
    .filter(date => date.startsWith(month))
    .flatMap(date => history[date]).length;
  const first = [saved?.since ?? today, ...Object.keys(history)].sort()[0].slice(0, 7);
  const turn = (by: number) => {
    const next = addMonths(month, by);
    setMonth(next);
    setSelected(next === today.slice(0, 7) ? today : `${next}-01`);
  };
  const arrow = (name: 'back' | 'chevron', label: string, by: number, can: boolean) => (
    <Press
      accessibilityLabel={label}
      accessibilityState={{ disabled: !can }}
      disabled={!can}
      onPress={() => turn(by)}
      style={styles.arrow}
    >
      <Icon name={name} color={can ? colors.text : colors.line} />
    </Press>
  );

  return (
    <ScrollView contentContainerStyle={styles.content}>
      {saved ? null : <PlanPrompt main />}
      <Stats
        items={[
          { icon: 'calendar', value: inMonth, label: 'done this month' },
          { icon: 'dumbbell', value: Object.values(history).flat().length, label: 'done in total' },
        ]}
      />
      <Card>
        <View style={styles.head}>
          {arrow('back', 'Previous month', -1, month > first)}
          <Text variant="title" accessibilityRole="header" accessibilityLiveRegion="polite">
            {monthName(month)}
          </Text>
          {arrow('chevron', 'Next month', 1, month < addMonths(today, MONTHS_AHEAD))}
        </View>
        <View style={styles.month}>
          <WeekdayNames />
          {weeks.map((days, i) => (
            <Week key={i} days={days} today={today} selected={selected} onSelect={setSelected} />
          ))}
          <View style={styles.legend} importantForAccessibility="no-hide-descendants">
            {(['training', 'done', 'missed'] as const).map(kind => (
              <View key={kind} style={styles.entry}>
                <Mark kind={kind} />
                <Text variant="caption" tone="muted">
                  {{ training: 'Training', done: 'Done', missed: 'Missed' }[kind]}
                </Text>
              </View>
            ))}
          </View>
        </View>
      </Card>
      {saved || day.kind === 'done' ? (
        <DayDetail
          day={day}
          plan={plan}
          history={history}
          today={today}
          onOpen={id => navigation.navigate('Workout', { id, fitted: true })}
          onChange={() => navigation.navigate('Day', { date: selected })}
        />
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { paddingTop: 8, paddingBottom: 24, gap: GAP },
  head: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 4,
    paddingHorizontal: 4,
  },
  arrow: { width: TOUCH, height: TOUCH, alignItems: 'center', justifyContent: 'center' },
  month: { paddingHorizontal: GUTTER - 4, paddingBottom: GUTTER, gap: 4 },
  legend: { flexDirection: 'row', gap: 20, paddingTop: 8, paddingHorizontal: 4 },
  entry: { flexDirection: 'row', alignItems: 'center', gap: 6 },
});
