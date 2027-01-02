import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useTheme } from '@/theme/theme';
import { CARD } from '@/theme/tokens';
import { Icon } from './Icon';
import { Press } from './Press';
import { Text } from './Text';

type Props = {
  title: string;
  detail?: string;
  on: boolean;
  onPress: () => void;
  /** More than one can be on. */
  many?: boolean;
  testID?: string;
};

/** One answer in a list of answers: a bright border and a check when it is picked. */
export function Choice({ title, detail, on, onPress, many, testID }: Props) {
  const { colors } = useTheme();
  return (
    <Press
      testID={testID}
      accessibilityRole={many ? 'checkbox' : 'radio'}
      accessibilityState={{ checked: on }}
      accessibilityLabel={detail ? `${title}. ${detail}` : title}
      onPress={onPress}
      style={[
        styles.choice,
        {
          backgroundColor: colors.surface,
          boxShadow: colors.shadow,
          borderColor: on ? colors.text : colors.surface,
        },
      ]}
    >
      <View style={styles.text}>
        <Text variant="strong">{title}</Text>
        {detail ? (
          <Text variant="caption" tone="muted">
            {detail}
          </Text>
        ) : null}
      </View>
      <View
        style={[
          styles.mark,
          on
            ? { backgroundColor: colors.text, borderColor: colors.text }
            : { borderColor: colors.muted },
          many ? styles.box : {},
        ]}
      >
        {on ? <Icon name="check" color={colors.surface} size={16} /> : null}
      </View>
    </Press>
  );
}

const styles = StyleSheet.create({
  choice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    minHeight: 64,
    borderWidth: 2,
    borderRadius: CARD,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  text: { flex: 1, gap: 2 },
  mark: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  box: { borderRadius: 7 },
});
