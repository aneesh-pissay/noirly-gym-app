import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useTheme } from '@/theme/theme';
import { GUTTER, TOUCH } from '@/theme/tokens';
import { Icon } from './Icon';
import { Press } from './Press';
import { Text } from './Text';

type Props = {
  place: string;
  /** One bar for each exercise or move; the ones before `at` are done. */
  count: number;
  at: number;
  onClose: () => void;
};

/** The X, where he is, and how much is done, at the top of the player. */
export function PlayerTop({ place, count, at, onClose }: Props) {
  const { colors } = useTheme();
  return (
    <View>
      <View style={styles.top}>
        <Press accessibilityLabel="End workout" onPress={onClose} style={styles.close}>
          <Icon name="close" color={colors.text} />
        </Press>
        <Text tone="muted" maxFontSizeMultiplier={1.3}>
          {place}
        </Text>
        <View style={styles.close} />
      </View>
      <View style={styles.bars} importantForAccessibility="no-hide-descendants">
        {Array.from({ length: count }, (_, i) => (
          <View
            key={i}
            style={[
              styles.bar,
              {
                backgroundColor: i < at ? colors.progress : i === at ? colors.muted : colors.raised,
              },
            ]}
          />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  close: { width: TOUCH + 8, height: TOUCH, alignItems: 'center', justifyContent: 'center' },
  bars: { flexDirection: 'row', gap: 4, paddingHorizontal: GUTTER, paddingTop: 4 },
  bar: { flex: 1, height: 4, borderRadius: 2 },
});
