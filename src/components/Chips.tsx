import React from 'react';
import { Pressable, ScrollView, StyleSheet } from 'react-native';
import { useTheme } from '@/theme/theme';
import { GUTTER, RADIUS, SANS_MEDIUM, TOUCH } from '@/theme/tokens';
import { Text } from './Text';

type Props<T extends string> = {
  options: { id: T; name: string }[];
  /** null shows everything. */
  value: T | null;
  onChange: (id: T | null) => void;
};

/** Narrows a list down. Scrolls sideways when there are more than fit. */
export function Chips<T extends string>({ options, value, onChange }: Props<T>) {
  const { colors } = useTheme();
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={styles.row}
      contentContainerStyle={styles.content}
    >
      {[{ id: null, name: 'All' }, ...options].map(({ id, name }) => {
        const on = id === value;
        return (
          <Pressable
            key={name}
            testID={`only-${id ?? 'all'}`}
            accessibilityRole="radio"
            accessibilityState={{ checked: on }}
            onPress={() => onChange(id)}
            style={({ pressed }) => [
              styles.item,
              { backgroundColor: on ? colors.text : colors.surface },
              pressed && !on && { opacity: 0.6 },
            ]}
          >
            <Text
              variant="caption"
              tone={on ? 'text' : 'muted'}
              maxFontSizeMultiplier={1.3}
              style={[styles.label, on && { color: colors.surface }]}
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
  row: { flexGrow: 0 },
  content: { paddingHorizontal: GUTTER, gap: 8 },
  item: {
    minHeight: TOUCH,
    borderRadius: RADIUS,
    paddingHorizontal: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: { fontFamily: SANS_MEDIUM },
});
