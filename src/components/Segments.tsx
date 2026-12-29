import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useTheme } from '@/theme/theme';
import { GUTTER, RADIUS, SANS_MEDIUM, TOUCH } from '@/theme/tokens';
import { Text } from './Text';

type Props<T extends string> = {
  options: { id: T; name: string }[];
  value: T;
  onChange: (id: T) => void;
};

/** One of two or three short choices, all in view. */
export function Segments<T extends string>({ options, value, onChange }: Props<T>) {
  const { colors } = useTheme();
  return (
    <View style={[styles.track, { backgroundColor: colors.raised }]} accessibilityRole="radiogroup">
      {options.map(({ id, name }) => {
        const on = id === value;
        return (
          <Pressable
            key={id}
            testID={`choose-${id}`}
            accessibilityRole="radio"
            accessibilityState={{ checked: on }}
            onPress={() => onChange(id)}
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
              {name}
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
