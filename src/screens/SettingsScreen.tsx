import React from 'react';
import { Alert, ScrollView, StyleSheet, View } from 'react-native';
import { Button } from '@/components/Button';
import { Card, Group } from '@/components/Card';
import { Icon, type IconName } from '@/components/Icon';
import { PlanPrompt } from '@/components/PlanPrompt';
import { Press } from '@/components/Press';
import { Segments } from '@/components/Segments';
import { Text } from '@/components/Text';
import { BuildLine, UpdateNotice } from '@/components/UpdateNotice';
import { LEVELS } from '@/data/workouts';
import type { TabProps } from '@/navigation/types';
import { usePlan } from '@/storage/plan';
import { useSchedule } from '@/storage/schedule';
import { useSettings, type Look } from '@/storage/settings';
import { useTheme } from '@/theme/theme';
import { GAP, GUTTER } from '@/theme/tokens';
import { STEPS } from './QuestionScreen';

const LOOKS: { id: Look; name: string }[] = [
  { id: 'system', name: 'Like phone' },
  { id: 'light', name: 'Light' },
  { id: 'dark', name: 'Dark' },
];

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View style={styles.section}>
      <Text variant="title" accessibilityRole="header" style={styles.title}>
        {title}
      </Text>
      {children}
    </View>
  );
}

type ToggleProps = {
  icon: IconName;
  title: string;
  detail: string;
  on: boolean;
  onChange: (on: boolean) => void;
  testID: string;
};

/** The whole row turns it on or off, not only the small switch. */
function Toggle({ icon, title, detail, on, onChange, testID }: ToggleProps) {
  const { colors } = useTheme();
  return (
    <Press
      row
      testID={testID}
      accessibilityRole="switch"
      accessibilityState={{ checked: on }}
      accessibilityLabel={`${title}. ${detail}`}
      onPress={() => onChange(!on)}
      style={styles.row}
    >
      <Icon name={icon} color={colors.text} />
      <View style={styles.text}>
        <Text>{title}</Text>
        <Text variant="caption" tone="muted">
          {detail}
        </Text>
      </View>
      <View
        style={[
          styles.track,
          on
            ? { backgroundColor: colors.text, borderColor: colors.text, alignItems: 'flex-end' }
            : { borderColor: colors.muted },
        ]}
      >
        <View style={[styles.knob, { backgroundColor: on ? colors.surface : colors.muted }]} />
      </View>
    </Press>
  );
}

export function SettingsScreen({ navigation }: TabProps<'Settings'>) {
  const answers = useSchedule(s => s.plan?.answers);
  const remove = useSchedule(s => s.remove);
  const level = usePlan(s => s.level) ?? 'beginner';
  const setLevel = usePlan(s => s.setLevel);
  const { look, vibration, warmUp, change } = useSettings();
  const { colors } = useTheme();

  const askToRemove = () =>
    Alert.alert('Delete your plan?', 'The workouts you finished stay in the calendar.', [
      { text: 'Keep it', style: 'cancel' },
      { text: 'Delete plan', style: 'destructive', onPress: remove },
    ]);

  return (
    <ScrollView contentContainerStyle={styles.content}>
      {answers ? (
        <Section title="My plan">
          <Group>
            {STEPS.map((s, step) => (
              <Press
                row
                key={s.id}
                testID={`setting-${s.id}`}
                accessibilityLabel={`${s.name}, ${s.value(answers)}`}
                onPress={() => navigation.navigate('Question', { step, answers, alone: true })}
                style={styles.row}
              >
                <Icon name={s.icon} color={colors.text} />
                <View style={styles.text}>
                  <Text variant="caption" tone="muted">
                    {s.name}
                  </Text>
                  <Text>{s.value(answers)}</Text>
                </View>
                <Icon name="chevron" color={colors.muted} size={18} />
              </Press>
            ))}
          </Group>
          <Text variant="caption" tone="muted" style={styles.note}>
            Another level, number of days or focus starts your plan from its first workout.
          </Text>
          <View style={styles.delete}>
            <Button
              quiet
              icon="trash"
              label="Delete plan"
              onPress={askToRemove}
              testID="delete-plan"
            />
          </View>
        </Section>
      ) : (
        <>
          <Section title="Level">
            <View style={styles.choose}>
              <Segments options={LEVELS} value={level} onChange={setLevel} />
            </View>
          </Section>
          <View style={styles.section}>
            <PlanPrompt />
          </View>
        </>
      )}
      <Section title="Workouts">
        <Group>
          <Toggle
            icon="flame"
            title="Warm-up first"
            detail="2 to 3 minutes before each workout"
            testID="toggle-warm-up"
            on={warmUp}
            onChange={on => change({ warmUp: on })}
          />
          <Toggle
            icon="buzz"
            title="Vibration"
            detail="When a rest ends and a set is done"
            testID="toggle-vibration"
            on={vibration}
            onChange={on => change({ vibration: on })}
          />
        </Group>
      </Section>
      <Section title="Appearance">
        <View style={styles.choose}>
          <Segments options={LOOKS} value={look} onChange={id => change({ look: id })} />
        </View>
      </Section>
      <Section title="App">
        <UpdateNotice />
        <Card>
          <BuildLine />
        </Card>
      </Section>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { paddingTop: 8, paddingBottom: 24 },
  section: { paddingBottom: 24, gap: GAP },
  choose: { paddingHorizontal: GUTTER },
  title: { paddingHorizontal: GUTTER, marginBottom: -4 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    minHeight: 68,
    paddingHorizontal: GUTTER,
    paddingVertical: 10,
  },
  text: { flex: 1, gap: 2 },
  track: { width: 46, height: 28, borderRadius: 14, borderWidth: 2, padding: 3 },
  knob: { width: 18, height: 18, borderRadius: 9 },
  note: { paddingHorizontal: GUTTER },
  delete: { paddingHorizontal: GUTTER },
});
