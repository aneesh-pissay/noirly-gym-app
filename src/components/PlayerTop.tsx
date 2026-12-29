import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useTheme } from '@/theme/theme';
import { TOUCH } from '@/theme/tokens';
import { Icon } from './Icon';
import { Press } from './Press';
import { Text } from './Text';

/** The X and where he is, at the top of the player. */
export function PlayerTop({ place, onClose }: { place: string; onClose: () => void }) {
  const { colors } = useTheme();
  return (
    <View style={styles.top}>
      <Press accessibilityLabel="End workout" onPress={onClose} style={styles.close}>
        <Icon name="close" color={colors.text} />
      </Press>
      <Text tone="muted" maxFontSizeMultiplier={1.3}>
        {place}
      </Text>
      <View style={styles.close} />
    </View>
  );
}

const styles = StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  close: { width: TOUCH + 8, height: TOUCH, alignItems: 'center', justifyContent: 'center' },
});
