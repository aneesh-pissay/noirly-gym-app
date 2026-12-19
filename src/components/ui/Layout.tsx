import React from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
  type ScrollViewProps,
  type ViewStyle,
} from 'react-native';
import { useTheme } from '@/theme/ThemeProvider';
import { AppText } from './AppText';
import { Icon, type IconName } from './Icon';

export function Screen({
  children,
  scroll = true,
  contentStyle,
  ...rest
}: { children: React.ReactNode; scroll?: boolean; contentStyle?: ViewStyle } & ScrollViewProps) {
  const { colors, spacing } = useTheme();
  const inner = scroll ? (
    <ScrollView
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={[
        { padding: spacing.lg, gap: spacing.lg, paddingBottom: spacing.xxl * 2 },
        contentStyle,
      ]}
      {...rest}
    >
      {children}
    </ScrollView>
  ) : (
    <View style={[{ flex: 1 }, contentStyle]}>{children}</View>
  );
  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: colors.background }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      {inner}
    </KeyboardAvoidingView>
  );
}

export function Card({
  children,
  style,
  onPress,
  accessibilityLabel,
  testID,
}: {
  children: React.ReactNode;
  style?: ViewStyle;
  onPress?: () => void;
  accessibilityLabel?: string;
  testID?: string;
}) {
  const { colors, radius, spacing } = useTheme();
  const base = [
    {
      backgroundColor: colors.surface,
      borderRadius: radius.lg,
      padding: spacing.lg,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: colors.border,
    },
    style,
  ];
  if (onPress) {
    return (
      <Pressable
        testID={testID}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        onPress={onPress}
        style={({ pressed }) => [
          ...base,
          pressed && { backgroundColor: colors.surfaceRaised, borderColor: colors.borderStrong },
        ]}
      >
        {children}
      </Pressable>
    );
  }
  return (
    <View testID={testID} style={base}>
      {children}
    </View>
  );
}

export function SectionHeader({ title, action }: { title: string; action?: React.ReactNode }) {
  return (
    <View style={styles.sectionHeader}>
      <AppText variant="label" tone="muted" accessibilityRole="header">
        {title}
      </AppText>
      {action}
    </View>
  );
}

export function ListRow({
  title,
  subtitle,
  icon,
  onPress,
  right,
  testID,
}: {
  title: string;
  subtitle?: string;
  icon?: IconName;
  onPress?: () => void;
  right?: React.ReactNode;
  testID?: string;
}) {
  const { colors, spacing, radius } = useTheme();
  return (
    <Pressable
      testID={testID}
      onPress={onPress}
      disabled={!onPress}
      accessibilityRole={onPress ? 'button' : undefined}
      accessibilityLabel={subtitle ? `${title}, ${subtitle}` : title}
      style={({ pressed }) => [
        styles.row,
        {
          paddingVertical: spacing.md,
          paddingHorizontal: spacing.sm,
          marginHorizontal: -spacing.sm,
          borderRadius: radius.md,
          backgroundColor: pressed ? colors.surfaceRaised : 'transparent',
        },
      ]}
    >
      {icon ? <Icon name={icon} color={colors.textMuted} /> : null}
      <View style={{ flex: 1 }}>
        <AppText variant="bodyStrong">{title}</AppText>
        {subtitle ? (
          <AppText variant="caption" tone="muted">
            {subtitle}
          </AppText>
        ) : null}
      </View>
      {right ?? (onPress ? <Icon name="chevronRight" color={colors.textFaint} size={18} /> : null)}
    </Pressable>
  );
}

export function Divider() {
  const { colors } = useTheme();
  return <View style={{ height: StyleSheet.hairlineWidth, backgroundColor: colors.border }} />;
}

export function EmptyState({
  title,
  body,
  action,
}: {
  title: string;
  body?: string;
  action?: React.ReactNode;
}) {
  return (
    <View style={styles.empty}>
      <AppText variant="title" center>
        {title}
      </AppText>
      {body ? (
        <AppText tone="muted" center>
          {body}
        </AppText>
      ) : null}
      {action}
    </View>
  );
}

/** Stat tile: a big Fraunces figure over a muted sentence-case label. */
export function Stat({ label, value }: { label: string; value: string }) {
  const { colors, radius, spacing } = useTheme();
  return (
    <View
      style={{
        flex: 1,
        minWidth: 0,
        gap: spacing.xs,
        padding: spacing.md,
        borderRadius: radius.md,
        backgroundColor: colors.surfaceRaised,
      }}
      accessible
      accessibilityLabel={`${label}: ${value}`}
    >
      <AppText variant="stat" numberOfLines={1} adjustsFontSizeToFit>
        {value}
      </AppText>
      <AppText variant="caption" tone="muted">
        {label}
      </AppText>
    </View>
  );
}

/** Small sentence-case line above a page title. */
export function Eyebrow({ children }: { children: React.ReactNode }) {
  return (
    <AppText variant="meta" tone="faint">
      {children}
    </AppText>
  );
}

const styles = StyleSheet.create({
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    minHeight: 32,
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 48 },
  empty: { alignItems: 'center', gap: 12, paddingVertical: 48, paddingHorizontal: 24 },
});
