import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { dayNumber, longDate, WEEKDAYS, type DateKey } from '@/data/dates';
import type { Day } from '@/data/schedule';
import { workoutById } from '@/data/workouts';
import { useTheme } from '@/theme/theme';
import { RADIUS, SANS_MEDIUM } from '@/theme/tokens';
import { Icon } from './Icon';
import { Text } from './Text';

const MARK = 14;

/** Under the number: a check for done, a dot for training, a ring for missed, nothing for rest. */
export function Mark({ kind }: { kind: Day['kind'] }) {
  const { colors } = useTheme();
  if (kind === 'done') {
    return <Icon name="check" color={colors.progress} size={MARK} />;
  }
  if (kind === 'training' || kind === 'missed') {
    return (
      <View
        style={[
          styles.dot,
          kind === 'training'
            ? { backgroundColor: colors.text, borderColor: colors.text }
            : { borderColor: colors.muted },
        ]}
      />
    );
  }
  return null;
}

const WORDS: Record<Day['kind'], string> = {
  done: 'done',
  missed: 'missed',
  training: 'training day',
  rest: 'rest day',
  none: '',
};

function words(day: Day): string {
  const names = day.workouts.map(id => workoutById(id).name);
  return [longDate(day.date), WORDS[day.kind], ...names].filter(Boolean).join(', ');
}

export function WeekdayNames() {
  return (
    <View style={styles.week} importantForAccessibility="no-hide-descendants">
      {WEEKDAYS.map(name => (
        <Text
          key={name}
          variant="caption"
          tone="muted"
          style={styles.name}
          maxFontSizeMultiplier={1.2}
        >
          {name.slice(0, 1)}
        </Text>
      ))}
    </View>
  );
}

type WeekProps = {
  days: (Day | null)[];
  today: DateKey;
  selected: DateKey;
  onSelect: (date: DateKey) => void;
};

export function Week({ days, today, selected, onSelect }: WeekProps) {
  const { colors } = useTheme();
  return (
    <View style={styles.week}>
      {days.map((day, i) => {
        if (!day) {
          return <View key={i} style={styles.cell} />;
        }
        const on = day.date === selected;
        const isToday = day.date === today;
        return (
          <Pressable
            key={i}
            testID={`day-${day.date}`}
            accessibilityRole="button"
            accessibilityState={{ selected: on }}
            accessibilityLabel={isToday ? `Today, ${words(day)}` : words(day)}
            onPress={() => onSelect(day.date)}
            style={({ pressed }) => [
              styles.cell,
              { borderColor: isToday ? colors.text : 'transparent' },
              on && { backgroundColor: colors.raised },
              pressed && !on && { opacity: 0.6 },
            ]}
          >
            <Text
              tone={isToday || on || day.kind !== 'none' ? 'text' : 'muted'}
              maxFontSizeMultiplier={1.2}
              style={isToday ? styles.today : undefined}
            >
              {dayNumber(day.date)}
            </Text>
            <View style={styles.mark}>
              <Mark kind={day.kind} />
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  week: { flexDirection: 'row', gap: 4 },
  name: { flex: 1, textAlign: 'center' },
  cell: {
    flex: 1,
    minHeight: 56,
    borderRadius: RADIUS,
    borderWidth: 1,
    borderColor: 'transparent',
    alignItems: 'center',
    justifyContent: 'center',
  },
  today: { fontFamily: SANS_MEDIUM },
  mark: { height: MARK, justifyContent: 'center' },
  dot: { width: 7, height: 7, borderRadius: 4, borderWidth: 1.5 },
});
