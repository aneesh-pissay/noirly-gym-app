import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useTheme } from '@/theme/ThemeProvider';
import { AppText } from './AppText';
import { IconButton } from './Button';

type Props = {
  label: string;
  value: number;
  onChange: (value: number) => void;
  step?: number;
  min?: number;
  max?: number;
  format?: (value: number) => string;
  testID?: string;
};

/** A − value + control with 48dp buttons, exposed to screen readers as adjustable. */
export function Stepper({
  label,
  value,
  onChange,
  step = 1,
  min = 0,
  max = 999,
  format,
  testID,
}: Props) {
  const { colors, radius } = useTheme();
  const set = (v: number) => onChange(Math.max(min, Math.min(max, v)));
  const text = format ? format(value) : String(value);
  return (
    <View style={{ alignItems: 'center', gap: 2 }}>
      <AppText variant="label" tone="muted">
        {label}
      </AppText>
      <View
        testID={testID}
        accessible
        accessibilityRole="adjustable"
        accessibilityLabel={label}
        accessibilityValue={{ text }}
        accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
        onAccessibilityAction={e =>
          set(value + (e.nativeEvent.actionName === 'increment' ? step : -step))
        }
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          backgroundColor: colors.surfaceRaised,
          borderColor: colors.border,
          borderWidth: StyleSheet.hairlineWidth,
          borderRadius: radius.md,
        }}
      >
        <IconButton
          icon="minus"
          label={`${label} −`}
          onPress={() => set(value - step)}
          disabled={value <= min}
        />
        <AppText variant="number" style={{ minWidth: 52, textAlign: 'center' }}>
          {text}
        </AppText>
        <IconButton
          icon="plus"
          label={`${label} +`}
          onPress={() => set(value + step)}
          disabled={value >= max}
        />
      </View>
    </View>
  );
}
