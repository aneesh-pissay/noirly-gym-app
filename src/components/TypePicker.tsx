import React from 'react';
import { Pressable, ScrollView, StyleSheet } from 'react-native';
import { TYPES, type WorkoutType } from '@/data/workouts';
import { useTheme } from '@/theme/theme';
import { GUTTER, RADIUS, SANS_MEDIUM, TOUCH } from '@/theme/tokens';
import { Text } from './Text';

/** null stands for the plan. */
type Choice = WorkoutType | null;
type Props = { value: Choice; onChange: (type: Choice) => void };

const CHOICES: { id: Choice; name: string }[] = [{ id: null, name: 'My plan' }, ...TYPES];

export function TypePicker({ value, onChange }: Props) {
  const { colors } = useTheme();
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      accessibilityRole="tablist"
      contentContainerStyle={styles.content}
    >
      {CHOICES.map(({ id, name }) => {
        const on = id === value;
        return (
          <Pressable
            key={name}
            testID={`type-${id ?? 'plan'}`}
            accessibilityRole="tab"
            accessibilityState={{ selected: on }}
            onPress={() => onChange(id)}
            style={({ pressed }) => [
              styles.item,
              { borderColor: on ? colors.text : colors.line },
              pressed && !on && { opacity: 0.6 },
            ]}
          >
            <Text
              variant="caption"
              tone={on ? 'text' : 'muted'}
              maxFontSizeMultiplier={1.3}
              style={styles.label}
            >
              {name}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: GUTTER, gap: 8 },
  item: {
    minHeight: TOUCH,
    borderWidth: 1,
    borderRadius: RADIUS,
    paddingHorizontal: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: { fontFamily: SANS_MEDIUM },
});
