import React, { useState } from 'react';
import { Linking, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Button } from '@/components/Button';
import { Choice } from '@/components/Choice';
import { Footer } from '@/components/Footer';
import { Text } from '@/components/Text';
import { listDays, timeText, WEEKDAYS } from '@/data/dates';
import { FOCUSES, GOALS, MINUTES } from '@/data/fit';
import { MOST_FOCUS, type Answers } from '@/data/schedule';
import { levelInfo, LEVELS, TYPES } from '@/data/workouts';
import type { ScreenProps } from '@/navigation/types';
import { askToRemind, canRemind, pickTime } from '@/services/reminders';
import { usePlan } from '@/storage/plan';
import { useSchedule } from '@/storage/schedule';
import type { IconName } from '@/theme/icons';
import { useTheme } from '@/theme/theme';
import { GUTTER, RADIUS } from '@/theme/tokens';

type StepProps = { answers: Answers; set: (some: Partial<Answers>) => void };
type Step = {
  id: string;
  icon: IconName;
  /** On the settings screen. */
  name: string;
  question: string;
  hint: (a: Answers) => string;
  value: (a: Answers) => string;
  Body: (props: StepProps) => React.JSX.Element;
};

const USUAL_REMINDER = 18 * 60;
const focusName = (id: string) => TYPES.find(t => t.id === id)?.name ?? id;

function LevelStep({ answers, set }: StepProps) {
  return (
    <>
      {LEVELS.map(l => (
        <Choice
          key={l.id}
          testID={`answer-${l.id}`}
          title={l.name}
          detail={l.about}
          on={answers.level === l.id}
          onPress={() => set({ level: l.id })}
        />
      ))}
    </>
  );
}

function DaysStep({ answers: { days }, set }: StepProps) {
  const { colors } = useTheme();
  const rest = WEEKDAYS.map((_, i) => i).filter(i => !days.includes(i));
  return (
    <>
      <View style={styles.days}>
        {WEEKDAYS.map((name, i) => {
          const on = days.includes(i);
          return (
            <Pressable
              key={name}
              testID={`answer-day-${i}`}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: on }}
              accessibilityLabel={name}
              onPress={() =>
                set({ days: on ? days.filter(d => d !== i) : [...days, i].sort((a, b) => a - b) })
              }
              style={({ pressed }) => [
                styles.day,
                { backgroundColor: on ? colors.text : colors.surface, boxShadow: colors.shadow },
                pressed && { opacity: 0.6 },
              ]}
            >
              <Text
                variant={on ? 'strong' : 'body'}
                tone={on ? 'text' : 'muted'}
                style={on && { color: colors.surface }}
                maxFontSizeMultiplier={1.1}
              >
                {name.slice(0, 2)}
              </Text>
            </Pressable>
          );
        })}
      </View>
      <Text tone="muted">
        {days.length === 0
          ? 'Pick at least one day.'
          : rest.length === 0
          ? 'Your body grows on rest days. Leave at least one day free.'
          : `Training: ${listDays(days)}. Rest: ${listDays(rest)}.`}
      </Text>
    </>
  );
}

function MinutesStep({ answers, set }: StepProps) {
  return (
    <>
      {MINUTES.map(m => (
        <Choice
          key={m}
          testID={`answer-${m}`}
          title={`${m} minutes`}
          on={answers.minutes === m}
          onPress={() => set({ minutes: m })}
        />
      ))}
    </>
  );
}

function GoalStep({ answers, set }: StepProps) {
  return (
    <>
      {GOALS.map(g => (
        <Choice
          key={g.id}
          testID={`answer-${g.id}`}
          title={g.name}
          detail={g.about}
          on={answers.goal === g.id}
          onPress={() => set({ goal: g.id })}
        />
      ))}
    </>
  );
}

function FocusStep({ answers: { focus }, set }: StepProps) {
  return (
    <>
      <Choice
        title="Everything equally"
        testID="answer-equal"
        on={focus.length === 0}
        onPress={() => set({ focus: [] })}
      />
      {FOCUSES.map(f => {
        const on = focus.includes(f);
        return (
          <Choice
            many
            key={f}
            testID={`answer-${f}`}
            title={focusName(f)}
            on={on}
            // A third one takes the place of the oldest.
            onPress={() =>
              set({ focus: on ? focus.filter(x => x !== f) : [...focus, f].slice(-MOST_FOCUS) })
            }
          />
        );
      })}
    </>
  );
}

function ReminderStep({ answers: { remindAt }, set }: StepProps) {
  const [refused, setRefused] = useState(false);
  const turnOn = async () => {
    const allowed = await askToRemind();
    setRefused(!allowed);
    if (!allowed) {
      return;
    }
    const time = await pickTime(remindAt ?? USUAL_REMINDER);
    if (time !== null) {
      set({ remindAt: time });
    }
  };
  return (
    <>
      <Choice
        title="No reminders"
        testID="answer-no-reminder"
        on={remindAt === null}
        onPress={() => set({ remindAt: null })}
      />
      <Choice
        testID="answer-reminder"
        title={remindAt === null ? 'Remind me' : `At ${timeText(remindAt)}`}
        detail={remindAt === null ? 'You pick the time next.' : 'Tap to pick another time.'}
        on={remindAt !== null}
        onPress={turnOn}
      />
      {refused ? (
        <>
          <Text accessibilityLiveRegion="polite">
            Notifications are off for Noirly Gym, so it cannot remind you.
          </Text>
          <Button quiet label="Open settings" onPress={() => Linking.openSettings()} />
        </>
      ) : null}
    </>
  );
}

const ALL: Step[] = [
  {
    id: 'level',
    icon: 'level',
    name: 'Level',
    question: 'What is your level?',
    hint: () => 'It decides which exercises you get.',
    value: a => levelInfo(a.level).name,
    Body: LevelStep,
  },
  {
    id: 'days',
    icon: 'calendar',
    name: 'Training days',
    question: 'Which days can you train?',
    hint: a => `At your level, ${levelInfo(a.level).week} works well.`,
    value: a => listDays(a.days),
    Body: DaysStep,
  },
  {
    id: 'minutes',
    icon: 'clock',
    name: 'Time',
    question: 'How long is a workout?',
    hint: () => 'The warm-up of 2 to 3 minutes comes on top.',
    value: a => `${a.minutes} minutes`,
    Body: MinutesStep,
  },
  {
    id: 'goal',
    icon: 'target',
    name: 'Goal',
    question: 'What is your goal?',
    hint: () => 'It decides the reps and how long you rest.',
    value: a => GOALS.find(g => g.id === a.goal)?.name ?? '',
    Body: GoalStep,
  },
  {
    id: 'focus',
    icon: 'muscle',
    name: 'Focus',
    question: 'What do you want more of?',
    hint: () => `Pick up to ${MOST_FOCUS}. They come up more often.`,
    value: a => a.focus.map(focusName).join(' and ') || 'Everything equally',
    Body: FocusStep,
  },
  {
    id: 'reminder',
    icon: 'bell',
    name: 'Reminder',
    question: 'Shall we remind you?',
    hint: () => 'Only on training days. Android may show it a little late.',
    value: a => (a.remindAt === null ? 'Off' : timeText(a.remindAt)),
    Body: ReminderStep,
  },
];

export const STEPS = ALL.filter(s => s.id !== 'reminder' || canRemind);

export function QuestionScreen({ navigation, route }: ScreenProps<'Question'>) {
  const { step, alone } = route.params;
  const [answers, setAnswers] = useState(route.params.answers);
  const save = useSchedule(s => s.save);
  const setLevel = usePlan(s => s.setLevel);
  const { question, hint, Body } = STEPS[step];
  const last = step === STEPS.length - 1;

  const go = () => {
    if (!alone && !last) {
      navigation.push('Question', { step: step + 1, answers });
      return;
    }
    save(answers);
    setLevel(answers.level);
    if (alone) {
      navigation.goBack();
    } else {
      navigation.popTo('Tabs', { screen: 'Today' });
    }
  };

  return (
    <View style={styles.screen}>
      <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
        <Text variant="display" accessibilityRole="header">
          {question}
        </Text>
        <Text tone="muted" style={styles.hint}>
          {hint(answers)}
        </Text>
        <Body answers={answers} set={some => setAnswers(a => ({ ...a, ...some }))} />
      </ScrollView>
      <Footer>
        <Button
          testID="next"
          label={alone ? 'Save' : last ? 'Make my plan' : 'Next'}
          disabled={answers.days.length === 0}
          onPress={go}
        />
      </Footer>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { paddingHorizontal: GUTTER, paddingTop: 8, paddingBottom: 16, gap: 12 },
  hint: { marginBottom: 8 },
  days: { flexDirection: 'row', gap: 6 },
  day: {
    flex: 1,
    minHeight: 60,
    borderRadius: RADIUS,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
