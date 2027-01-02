import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useTheme } from '@/theme/theme';
import { RADIUS, TOUCH } from '@/theme/tokens';
import { Icon, type IconName } from './Icon';
import { Press } from './Press';
import { Text } from './Text';

type Props = {
  label: string;
  icon?: IconName;
  onPress: () => void;
  quiet?: boolean;
  /** Sits at the end of a row. Bright, but not gold, and as wide whatever it says. */
  inRow?: boolean;
  disabled?: boolean;
  testID?: string;
};

/** The gold button is the one main action on a screen; `quiet` is for anything beside it. */
export function Button({ label, icon, onPress, quiet, inRow, disabled, testID }: Props) {
  const { colors } = useTheme();
  const plain = quiet || disabled;
  const words = disabled
    ? colors.muted
    : plain
    ? colors.text
    : inRow
    ? colors.surface
    : colors.onAccent;
  return (
    <Press
      onPress={onPress}
      testID={testID}
      disabled={disabled}
      accessibilityState={{ disabled }}
      style={[
        styles.button,
        inRow ? styles.inRow : {},
        { backgroundColor: plain ? colors.raised : inRow ? colors.text : colors.accent },
      ]}
    >
      <View style={styles.inside}>
        {icon ? <Icon name={icon} color={words} size={20} /> : null}
        <Text
          variant="strong"
          maxFontSizeMultiplier={inRow ? 1.2 : 1.4}
          style={[styles.label, { color: words }]}
        >
          {label}
        </Text>
      </View>
    </Press>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 56,
    borderRadius: RADIUS,
    paddingHorizontal: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  inRow: { minHeight: TOUCH, minWidth: 112, paddingHorizontal: 12 },
  inside: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  label: { fontVariant: ['tabular-nums'], flexShrink: 1, textAlign: 'center' },
});
