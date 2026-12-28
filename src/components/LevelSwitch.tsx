import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import type { Level } from '@/data/exercises';
import { LEVELS } from '@/data/workouts';
import { useTheme } from '@/theme/theme';
import { GUTTER, RADIUS, SANS_MEDIUM, TOUCH } from '@/theme/tokens';
import { Text } from './Text';

type Props = { value: Level; onChange: (level: Level) => void };

export function LevelSwitch({ value, onChange }: Props) {
  const { colors } = useTheme();
  return (
    <View style={[styles.track, { backgroundColor: colors.raised }]} accessibilityRole="tablist">
      {LEVELS.map(l => {
        const on = l.id === value;
        return (
          <Pressable
            key={l.id}
            accessibilityRole="tab"
            accessibilityState={{ selected: on }}
            onPress={() => onChange(l.id)}
            style={({ pressed }) => [
              styles.item,
              on && { backgroundColor: colors.background },
              pressed && !on && { opacity: 0.6 },
            ]}
          >
            <Text
              variant="caption"
              tone={on ? 'text' : 'muted'}
              numberOfLines={1}
              maxFontSizeMultiplier={1.2}
              style={styles.label}
            >
              {l.name}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  track: { flexDirection: 'row', borderRadius: RADIUS, padding: 3, marginHorizontal: GUTTER },
  item: {
    flex: 1,
    minHeight: TOUCH - 6,
    borderRadius: RADIUS - 3,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: { fontFamily: SANS_MEDIUM },
});
