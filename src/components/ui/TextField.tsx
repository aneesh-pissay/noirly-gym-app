import React from 'react';
import { StyleSheet, TextInput, View, type TextInputProps } from 'react-native';
import { useTheme } from '@/theme/ThemeProvider';
import { AppText } from './AppText';

type Props = Omit<TextInputProps, 'ref'> & { label?: string; error?: string };

export function TextField({ label, error, style, multiline, ...rest }: Props) {
  const { colors, radius, typography } = useTheme();
  return (
    <View style={{ gap: 6 }}>
      {label ? (
        <AppText variant="label" tone="muted">
          {label}
        </AppText>
      ) : null}
      <TextInput
        placeholderTextColor={colors.textFaint}
        accessibilityLabel={label ?? rest.placeholder}
        multiline={multiline}
        maxFontSizeMultiplier={1.8}
        {...rest}
        style={[
          typography.body,
          styles.input,
          {
            color: colors.text,
            backgroundColor: colors.surfaceRaised,
            borderRadius: radius.md,
            borderColor: error ? colors.danger : colors.borderStrong,
            minHeight: multiline ? 120 : 48,
            textAlignVertical: multiline ? 'top' : 'center',
          },
          style,
        ]}
      />
      {error ? (
        <AppText variant="caption" tone="danger">
          {error}
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  input: { paddingHorizontal: 14, paddingVertical: 10, borderWidth: StyleSheet.hairlineWidth },
});
