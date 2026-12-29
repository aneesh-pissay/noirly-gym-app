import React from 'react';
import { StyleSheet } from 'react-native';
import { useTheme } from '@/theme/theme';
import { RADIUS, TOUCH } from '@/theme/tokens';
import { Press } from './Press';
import { Text } from './Text';

type Props = {
  label: string;
  onPress: () => void;
  quiet?: boolean;
  /** Sits at the end of a row. Bright, but not gold, and as wide whatever it says. */
  inRow?: boolean;
  disabled?: boolean;
  testID?: string;
};

/** The gold button is the one main action on a screen; `quiet` is for anything beside it. */
export function Button({ label, onPress, quiet, inRow, disabled, testID }: Props) {
  const { colors } = useTheme();
  const plain = quiet || disabled;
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
      <Text
        variant="strong"
        tone={plain || inRow ? 'text' : 'onAccent'}
        maxFontSizeMultiplier={inRow ? 1.2 : 1.4}
        style={[
          styles.label,
          disabled && { color: colors.muted },
          inRow && !plain && { color: colors.background },
        ]}
      >
        {label}
      </Text>
    </Press>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 54,
    borderRadius: RADIUS,
    paddingHorizontal: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  inRow: { minHeight: TOUCH, minWidth: 112, paddingHorizontal: 12 },
  label: { fontVariant: ['tabular-nums'] },
});
