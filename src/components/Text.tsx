import React from 'react';
import { Text as RNText, type TextProps } from 'react-native';
import { useTheme } from '@/theme/theme';
import { type } from '@/theme/tokens';

type Props = TextProps & {
  variant?: keyof typeof type;
  tone?: 'text' | 'muted' | 'onAccent';
};

export function Text({ variant = 'body', tone = 'text', style, ...rest }: Props) {
  const { colors } = useTheme();
  return (
    <RNText
      {...rest}
      style={[type[variant], { color: colors[tone], includeFontPadding: false }, style]}
    />
  );
}
