import React from 'react';
import { ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Card } from '@/components/Card';
import { Stage } from '@/components/ExercisePicture';
import { Icon } from '@/components/Icon';
import { Press } from '@/components/Press';
import { Text } from '@/components/Text';
import { exerciseById } from '@/data/exercises';
import { LEVELS } from '@/data/workouts';
import { usePlan } from '@/storage/plan';
import { useTheme } from '@/theme/theme';
import { CARD, GUTTER } from '@/theme/tokens';

export function LevelScreen() {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const setLevel = usePlan(s => s.setLevel);
  return (
    <ScrollView
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={{ paddingTop: insets.top + 8, paddingBottom: insets.bottom + 24 }}
    >
      <Card>
        <Stage exercise={exerciseById('standing-press')} height={height * 0.36} />
      </Card>
      <View style={styles.content}>
        <Text variant="display" accessibilityRole="header">
          Choose your level
        </Text>
        <Text tone="muted" style={styles.intro}>
          Every workout uses dumbbells and an adjustable bench. You can change level any time.
        </Text>
        {LEVELS.map(l => (
          <Press
            key={l.id}
            testID={`level-${l.id}`}
            accessibilityLabel={`${l.name}. ${l.about}`}
            onPress={() => setLevel(l.id)}
            style={[styles.option, { backgroundColor: colors.surface, boxShadow: colors.shadow }]}
          >
            <View style={styles.text}>
              <Text variant="title">{l.name}</Text>
              <Text variant="caption" tone="muted">
                {l.about}
              </Text>
            </View>
            <Icon name="chevron" color={colors.muted} size={18} />
          </Press>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: GUTTER, paddingTop: 16, gap: 12 },
  intro: { marginBottom: 12 },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    minHeight: 76,
    borderRadius: CARD,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  text: { flex: 1, gap: 2 },
});
