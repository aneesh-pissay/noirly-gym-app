import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useTheme } from '@/theme/theme';
import { RADIUS } from '@/theme/tokens';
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
      style={[styles.choice, { borderColor: on ? colors.text : colors.line }]}
    >
      <View style={styles.text}>
        <Text variant="strong">{title}</Text>
        {detail ? (
          <Text variant="caption" tone="muted">
            {detail}
          </Text>
        ) : null}
      </View>
      <View style={styles.mark}>{on ? <Icon name="check" color={colors.text} /> : null}</View>
    </Press>
  );
}

const styles = StyleSheet.create({
  choice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    minHeight: 60,
    borderWidth: 1,
    borderRadius: RADIUS,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  text: { flex: 1, gap: 2 },
  mark: { width: 22 },
});
