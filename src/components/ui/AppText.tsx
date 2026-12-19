import React from 'react';
import { Text, type TextProps } from 'react-native';
import { useTheme } from '@/theme/ThemeProvider';
import type { typography } from '@/theme/tokens';

type Variant = keyof typeof typography;
type Tone = 'default' | 'muted' | 'faint' | 'accent' | 'danger' | 'onAccent' | 'success';

export type AppTextProps = TextProps & { variant?: Variant; tone?: Tone; center?: boolean };

const TABULAR: Variant[] = ['number', 'meta', 'stat'];

/** Text that follows the theme and supports dynamic type (font scaling stays on). */
export function AppText({
  variant = 'body',
  tone = 'default',
  center,
  style,
  ...rest
}: AppTextProps) {
  const theme = useTheme();
  const color = {
    default: theme.colors.text,
    muted: theme.colors.textMuted,
    faint: theme.colors.textFaint,
    accent: theme.colors.accentText,
    danger: theme.colors.danger,
    onAccent: theme.colors.onAccent,
    success: theme.colors.success,
  }[tone];
  return (
    <Text
      maxFontSizeMultiplier={1.8}
      {...rest}
      style={[
        theme.typography[variant],
        { color },
        TABULAR.includes(variant) && { fontVariant: ['tabular-nums'] },
        center && { textAlign: 'center' },
        style,
      ]}
    />
  );
}
