import React from 'react';
import { StyleSheet } from 'react-native';
import { useTheme } from '@/theme/theme';
import { RADIUS } from '@/theme/tokens';
import { Press } from './Press';
import { Text } from './Text';

type Props = {
  label: string;
  onPress: () => void;
  quiet?: boolean;
  disabled?: boolean;
  testID?: string;
};

/** The gold button is the one main action on a screen; `quiet` is for anything beside it. */
export function Button({ label, onPress, quiet, disabled, testID }: Props) {
  const { colors } = useTheme();
  return (
    <Press
      onPress={onPress}
      testID={testID}
      disabled={disabled}
      accessibilityState={{ disabled }}
      style={[
        styles.button,
        { backgroundColor: quiet || disabled ? colors.raised : colors.accent },
      ]}
    >
      <Text
        variant="strong"
        tone={disabled ? 'muted' : quiet ? 'text' : 'onAccent'}
        maxFontSizeMultiplier={1.4}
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
});
