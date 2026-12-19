import React from 'react';
import { ActivityIndicator, Pressable, StyleSheet, View, type ViewStyle } from 'react-native';
import { useTheme } from '@/theme/ThemeProvider';
import { TAP_TARGET } from '@/theme/tokens';
import { AppText } from './AppText';
import { Icon, type IconName } from './Icon';

type Props = {
  label: string;
  onPress: () => void;
  /**
   * `primary` is the gold "where you are" action; keep one per view. `secondary` is a raised
   * neutral button with a hairline, `ghost` is plain text, `danger` is a neutral button with
   * red text.
   */
  kind?: 'primary' | 'secondary' | 'ghost' | 'danger';
  icon?: IconName;
  disabled?: boolean;
  loading?: boolean;
  style?: ViewStyle;
  accessibilityHint?: string;
  testID?: string;
  compact?: boolean;
};

export function Button({
  label,
  onPress,
  kind = 'primary',
  icon,
  disabled,
  loading,
  style,
  accessibilityHint,
  testID,
  compact,
}: Props) {
  const { colors, radius } = useTheme();
  const look = {
    primary: {
      bg: colors.accent,
      pressedBg: colors.accent,
      fg: colors.onAccent,
      border: colors.accent,
    },
    secondary: {
      bg: colors.surfaceRaised,
      pressedBg: colors.surfaceTrack,
      fg: colors.text,
      border: colors.borderStrong,
    },
    ghost: {
      bg: 'transparent',
      pressedBg: colors.surfaceRaised,
      fg: colors.text,
      border: 'transparent',
    },
    danger: {
      bg: colors.surfaceRaised,
      pressedBg: colors.surfaceTrack,
      fg: colors.danger,
      border: colors.borderStrong,
    },
  }[kind];
  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: !!disabled, busy: !!loading }}
      disabled={disabled || loading}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        {
          backgroundColor: pressed ? look.pressedBg : look.bg,
          borderColor: look.border,
          borderRadius: radius.md,
          opacity: disabled ? 0.4 : kind === 'primary' && pressed ? 0.88 : 1,
          transform: [{ scale: pressed ? 0.98 : 1 }],
        },
        compact && styles.compact,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={look.fg} />
      ) : (
        <View style={styles.row}>
          {icon ? <Icon name={icon} color={look.fg} size={18} /> : null}
          <AppText variant="bodyStrong" style={{ color: look.fg }} numberOfLines={1}>
            {label}
          </AppText>
        </View>
      )}
    </Pressable>
  );
}

export function IconButton({
  icon,
  label,
  onPress,
  color,
  size = 22,
  disabled,
  testID,
}: {
  icon: IconName;
  label: string;
  onPress: () => void;
  color?: string;
  size?: number;
  disabled?: boolean;
  testID?: string;
}) {
  const { colors, radius } = useTheme();
  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      hitSlop={4}
      onPress={onPress}
      style={({ pressed }) => [
        styles.icon,
        {
          borderRadius: radius.md,
          backgroundColor: pressed ? colors.surfaceRaised : 'transparent',
          opacity: disabled ? 0.35 : 1,
        },
      ]}
    >
      <Icon name={icon} color={color ?? colors.text} size={size} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: TAP_TARGET,
    paddingHorizontal: 18,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: StyleSheet.hairlineWidth,
  },
  compact: { minHeight: TAP_TARGET, paddingHorizontal: 12 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  icon: { width: TAP_TARGET, height: TAP_TARGET, alignItems: 'center', justifyContent: 'center' },
});
