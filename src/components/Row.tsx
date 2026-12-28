import React from 'react';
import { StyleSheet, View } from 'react-native';
import type { Exercise } from '@/data/exercises';
import { useTheme } from '@/theme/theme';
import { GUTTER } from '@/theme/tokens';
import { Thumb } from './ExercisePicture';
import { Icon } from './Icon';
import { Press } from './Press';
import { Text } from './Text';

type Props = { picture: Exercise; title: string; detail: string; onPress: () => void };

/** Picture, name and one line of detail. Opens a screen. */
export function Row({ picture, title, detail, onPress }: Props) {
  const { colors } = useTheme();
  return (
    <Press row onPress={onPress} accessibilityLabel={`${title}, ${detail}`} style={styles.row}>
      <Thumb exercise={picture} />
      <View style={styles.text}>
        <Text variant="strong" numberOfLines={2}>
          {title}
        </Text>
        <Text variant="caption" tone="muted" numberOfLines={2}>
          {detail}
        </Text>
      </View>
      <Icon name="chevron" color={colors.muted} size={18} />
    </Press>
  );
}

export function Hairline() {
  const { colors } = useTheme();
  return <View style={[styles.line, { backgroundColor: colors.line }]} />;
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    paddingVertical: 8,
    paddingHorizontal: GUTTER,
  },
  text: { flex: 1, gap: 2 },
  line: { height: StyleSheet.hairlineWidth, marginLeft: GUTTER + 72 + 16, marginRight: GUTTER },
});
