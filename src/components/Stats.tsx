import React from 'react';
import { StyleSheet, View } from 'react-native';
import { GUTTER } from '@/theme/tokens';
import { Card } from './Card';
import { Text } from './Text';

/** Two or three large numbers side by side. */
export function Stats({ items }: { items: { value: string | number; label: string }[] }) {
  return (
    <Card>
      <View style={styles.row}>
        {items.map(({ value, label }) => (
          <View key={label} style={styles.item} accessible accessibilityLabel={`${value} ${label}`}>
            <Text variant="number" maxFontSizeMultiplier={1.3}>
              {value}
            </Text>
            <Text variant="caption" tone="muted" style={styles.label} maxFontSizeMultiplier={1.4}>
              {label}
            </Text>
          </View>
        ))}
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', paddingVertical: 16, paddingHorizontal: GUTTER - 8 },
  item: { flex: 1, alignItems: 'center', gap: 2, paddingHorizontal: 4 },
  label: { textAlign: 'center' },
});
