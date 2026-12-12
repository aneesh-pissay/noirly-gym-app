import React, { memo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useTheme } from '@/theme/ThemeProvider';
import type { ExerciseRow } from '@/db/schema';
import { ExerciseArt } from './ExerciseArt';
import { AppText, Icon } from './ui';

type Props = {
  exercise: ExerciseRow;
  onPress: (e: ExerciseRow) => void;
  selected?: boolean;
  selectable?: boolean;
};

function ExerciseListItemInner({ exercise, onPress, selected, selectable }: Props) {
  const { t } = useTranslation();
  const { colors, spacing } = useTheme();
  const muscles = exercise.primaryMuscles.map(m => t(`muscles.${m}`)).join(', ');
  const equipment = exercise.equipment
    .map(eq => t(`equipment.${eq}`, { defaultValue: eq }))
    .join(', ');
  return (
    <Pressable
      onPress={() => onPress(exercise)}
      accessibilityRole={selectable ? 'checkbox' : 'button'}
      accessibilityState={selectable ? { checked: !!selected } : undefined}
      accessibilityLabel={`${exercise.name}. ${muscles}. ${equipment}`}
      testID={`exercise-item-${exercise.slug ?? exercise.id}`}
      style={({ pressed }) => [
        styles.row,
        { paddingHorizontal: spacing.lg, paddingVertical: spacing.sm },
        pressed && { backgroundColor: colors.surface },
        selected && { backgroundColor: colors.surfaceRaised },
      ]}
    >
      <ExerciseArt exercise={exercise} size={56} active={false} />
      <View style={{ flex: 1 }}>
        <AppText variant="bodyStrong" numberOfLines={2}>
          {exercise.name}
        </AppText>
        <AppText variant="caption" tone="muted" numberOfLines={1}>
          {[muscles, equipment].filter(Boolean).join(' · ')}
        </AppText>
      </View>
      {selectable ? (
        <View
          style={[
            styles.check,
            {
              borderColor: selected ? colors.text : colors.borderStrong,
              backgroundColor: selected ? colors.text : 'transparent',
            },
          ]}
        >
          {selected ? <Icon name="check" color={colors.background} size={18} /> : null}
        </View>
      ) : null}
    </Pressable>
  );
}

export const ExerciseListItem = memo(ExerciseListItemInner);

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 72 },
  check: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
