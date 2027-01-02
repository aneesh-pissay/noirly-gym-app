import React from 'react';
import { StyleSheet, View, type ViewStyle } from 'react-native';
import { useTheme } from '@/theme/theme';
import { CARD, GUTTER, THUMB } from '@/theme/tokens';

type CardProps = { children: React.ReactNode; style?: ViewStyle | (ViewStyle | false)[] };

/** One topic per card. It has the videos' background colour, so he stands in it without a box. */
export function Card({ children, style }: CardProps) {
  const { colors } = useTheme();
  return (
    <View
      style={[
        styles.card,
        { backgroundColor: colors.surface, boxShadow: colors.shadow },
        ...[style].flat(),
      ]}
    >
      {/* Clips videos and ripples to the corners; the shadow is outside, on the card itself. */}
      <View style={styles.clip}>{children}</View>
    </View>
  );
}

type GroupProps = {
  children: React.ReactNode;
  /** The rows start with a picture, so the lines start after it. */
  pictures?: boolean;
};

/** A card with rows and a thin line between them. */
export function Group({ children, pictures }: GroupProps) {
  const { colors } = useTheme();
  const rows = React.Children.toArray(children);
  return (
    <Card>
      {rows.map((row, i) => (
        <React.Fragment key={i}>
          {i > 0 ? (
            <View
              style={[styles.line, pictures && styles.past, { backgroundColor: colors.line }]}
            />
          ) : null}
          {row}
        </React.Fragment>
      ))}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: CARD, marginHorizontal: GUTTER },
  clip: { borderRadius: CARD, overflow: 'hidden' },
  line: { height: StyleSheet.hairlineWidth, marginHorizontal: GUTTER },
  past: { marginLeft: GUTTER + THUMB + 16 },
});
