import React from 'react';
import { Alert, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button } from '@/components/Button';
import { Icon } from '@/components/Icon';
import { Press } from '@/components/Press';
import { Text } from '@/components/Text';
import type { ScreenProps } from '@/navigation/types';
import { useSchedule } from '@/storage/schedule';
import { useTheme } from '@/theme/theme';
import { GUTTER } from '@/theme/tokens';
import { STEPS } from './QuestionScreen';

export function PlanSettingsScreen({ navigation }: ScreenProps<'PlanSettings'>) {
  const answers = useSchedule(s => s.plan?.answers);
  const remove = useSchedule(s => s.remove);
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  if (!answers) {
    return null;
  }
  const askToRemove = () =>
    Alert.alert('Delete your plan?', 'The workouts you finished stay in the calendar.', [
      { text: 'Keep it', style: 'cancel' },
      {
        text: 'Delete plan',
        style: 'destructive',
        onPress: () => {
          navigation.popTo('Home');
          remove();
        },
      },
    ]);
  return (
    <ScrollView contentContainerStyle={{ paddingBottom: insets.bottom + 24 }}>
      {STEPS.map((s, step) => (
        <Press
          row
          key={s.id}
          testID={`setting-${s.id}`}
          accessibilityLabel={`${s.name}, ${s.value(answers)}`}
          onPress={() => navigation.navigate('Question', { step, answers, alone: true })}
          style={[styles.row, { borderColor: colors.line }]}
        >
          <View style={styles.text}>
            <Text variant="caption" tone="muted">
              {s.name}
            </Text>
            <Text>{s.value(answers)}</Text>
          </View>
          <Icon name="chevron" color={colors.muted} size={18} />
        </Press>
      ))}
      <Text variant="caption" tone="muted" style={styles.note}>
        Another level, number of days or focus starts your plan from its first workout.
      </Text>
      <View style={styles.delete}>
        <Button quiet label="Delete plan" onPress={askToRemove} testID="delete-plan" />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    minHeight: 68,
    marginHorizontal: GUTTER,
    paddingVertical: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  text: { flex: 1, gap: 2 },
  note: { paddingHorizontal: GUTTER, paddingTop: 16 },
  delete: { paddingHorizontal: GUTTER, paddingTop: 24 },
});
