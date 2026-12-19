import React from 'react';
import { Pressable, StyleSheet } from 'react-native';
import { useTheme } from '@/theme/ThemeProvider';
import { AppText } from './AppText';
import { Icon } from './Icon';

type Props = { label: string; selected?: boolean; onPress?: () => void; testID?: string };

/** Filter chip. Selected is neutral (raised fill, strong hairline and a check), never gold. */
export function Chip({ label, selected, onPress, testID }: Props) {
  const { colors, radius } = useTheme();
  return (
    <Pressable
      testID={testID}
      onPress={onPress}
      disabled={!onPress}
      hitSlop={{ top: 6, bottom: 6 }}
      accessibilityRole={onPress ? 'checkbox' : 'text'}
      accessibilityState={onPress ? { checked: !!selected } : undefined}
      accessibilityLabel={label}
      style={({ pressed }) => [
        styles.chip,
        {
          borderRadius: radius.sm,
          backgroundColor: selected
            ? colors.surfaceTrack
            : pressed
            ? colors.surfaceRaised
            : 'transparent',
          borderColor: selected ? colors.borderStrong : colors.border,
        },
      ]}
    >
      {selected ? <Icon name="check" size={14} color={colors.text} /> : null}
      <AppText variant="caption" tone={selected ? 'default' : 'muted'}>
        {label}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    minHeight: 36,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderWidth: 1,
  },
});
