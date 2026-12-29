import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Choice } from '@/components/Choice';
import { Text } from '@/components/Text';
import { weekdayOf } from '@/data/dates';
import { daysOf, planWorkout, REST, TRAIN, type Change } from '@/data/schedule';
import { lengthOf, TYPES, workoutsFor } from '@/data/workouts';
import { useToday } from '@/hooks/useToday';
import type { ScreenProps } from '@/navigation/types';
import { useSchedule } from '@/storage/schedule';
import { GUTTER } from '@/theme/tokens';

/** Changes one day of the plan. Nothing is lost: the workouts in line shift along. */
export function DayScreen({ navigation, route }: ScreenProps<'Day'>) {
  const { date } = route.params;
  const plan = useSchedule(s => s.plan);
  const history = useSchedule(s => s.history);
  const changeDay = useSchedule(s => s.changeDay);
  const insets = useSafeAreaInsets();
  const today = useToday();
  if (!plan) {
    return null;
  }
  const { [date]: change, ...changes } = plan.changes;
  const trains = plan.answers.days.includes(weekdayOf(date));
  const [next] = daysOf(
    { ...plan, changes: { ...changes, [date]: TRAIN } },
    history,
    today,
    date,
    date,
  );
  const nextWorkout = next.workouts[0] ? planWorkout(next.workouts[0], plan.answers) : null;

  const pick = (to: Change | null) => {
    changeDay(date, to);
    navigation.goBack();
  };
  const training = !change ? trains : change === TRAIN;
  const resting = !change ? !trains : change === REST;

  return (
    <ScrollView contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 24 }]}>
      <Choice
        testID="day-train"
        title="Next workout in my plan"
        detail={nextWorkout ? `${nextWorkout.name}, ${lengthOf(nextWorkout)}` : undefined}
        on={training}
        onPress={() => pick(trains ? null : TRAIN)}
      />
      <Choice
        testID="day-rest"
        title="Rest day"
        detail={trains ? 'Its workout moves to your next training day.' : undefined}
        on={resting}
        onPress={() => pick(trains ? REST : null)}
      />
      {TYPES.map(({ id, name }) => (
        <View key={id} style={styles.group}>
          <Text variant="title" accessibilityRole="header">
            {name}
          </Text>
          {workoutsFor(plan.answers.level, id).map(w => (
            <Choice
              key={w.id}
              testID={`day-${w.id}`}
              title={w.name}
              detail={lengthOf(planWorkout(w.id, plan.answers))}
              on={change === w.id}
              onPress={() => pick(w.id)}
            />
          ))}
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: GUTTER, paddingTop: 8, gap: 12 },
  group: { paddingTop: 20, gap: 12 },
});
