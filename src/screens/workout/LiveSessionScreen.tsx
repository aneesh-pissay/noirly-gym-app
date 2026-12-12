import React, { useCallback, useLayoutEffect, useState } from 'react';
import { Alert, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useTheme } from '@/theme/ThemeProvider';
import { useSettings } from '@/storage/settings';
import { useFocusData } from '@/hooks/useAsync';
import { useNow } from '@/hooks/useNow';
import { useRestTimer } from '@/state/restTimer';
import { haptics } from '@/services/haptics';
import { cancelRestDone } from '@/services/notifications';
import {
  addSet,
  completeSet,
  deleteSet,
  discardSession,
  finishSession,
  getSessionDetail,
  lastSetsForExercise,
  removeSlot,
  uncompleteSet,
  updateSet,
  type SessionSlot,
} from '@/db/repos/sessions';
import { afterSetCompleted } from '@/domain/superset';
import { formatClock, formatWeight } from '@/i18n/format';
import type { RootScreenProps } from '@/navigation/types';
import { SetRow, type SetValues } from '@/components/session/SetRow';
import { RestTimerBar } from '@/components/session/RestTimerBar';
import { AppText, Button, Card, Icon, IconButton, Screen } from '@/components/ui';
import type { SetLogRow } from '@/db/schema';

export function LiveSessionScreen({ navigation, route }: RootScreenProps<'LiveSession'>) {
  const { sessionId } = route.params;
  const { t } = useTranslation();
  const { colors, spacing } = useTheme();
  const unit = useSettings(s => s.unit);
  const startRest = useRestTimer(s => s.start);
  const [prBanner, setPrBanner] = useState<string | null>(null);
  const [nextSlotId, setNextSlotId] = useState<string | null>(null);

  const { data, reload, setData } = useFocusData(async () => {
    const detail = await getSessionDetail(sessionId);
    if (!detail) {
      return undefined;
    }
    const previous: Record<string, SetLogRow[]> = {};
    for (const slot of detail.slots) {
      if (!(slot.exerciseId in previous)) {
        previous[slot.exerciseId] = (await lastSetsForExercise(slot.exerciseId, sessionId)).filter(
          s => s.type !== 'warmup',
        );
      }
    }
    return { detail, previous };
  }, [sessionId]);
  const detail = data?.detail;
  const now = useNow(!!detail && detail.endedAt === null);

  const finish = useCallback(() => {
    const open = detail?.slots.flatMap(s => s.sets).filter(s => s.completedAt === null).length ?? 0;
    const done = detail?.slots.flatMap(s => s.sets).filter(s => s.completedAt !== null).length ?? 0;
    const run = async () => {
      await finishSession(sessionId);
      if (useRestTimer.getState().sessionId === sessionId) {
        useRestTimer.getState().skip();
      } else {
        cancelRestDone();
      }
      haptics.success();
      navigation.replace('SessionSummary', { sessionId });
    };
    if (done === 0) {
      Alert.alert(t('session.nothingTitle'), t('session.nothingBody'), [
        { text: t('common.cancel'), style: 'cancel' },
        {
          text: t('workout.discard'),
          style: 'destructive',
          onPress: async () => {
            await discardSession(sessionId);
            useRestTimer.getState().skip();
            navigation.goBack();
          },
        },
      ]);
      return;
    }
    Alert.alert(
      t('session.finishTitle'),
      open > 0 ? t('session.finishOpenSets', { count: open }) : t('session.finishBody'),
      [
        { text: t('common.cancel'), style: 'cancel' },
        { text: t('session.finish'), onPress: run },
      ],
    );
  }, [detail, navigation, sessionId, t]);

  const menu = useCallback(() => {
    Alert.alert(t('session.menuTitle'), undefined, [
      {
        text: t('workout.discard'),
        style: 'destructive',
        onPress: () =>
          Alert.alert(t('workout.discardTitle'), t('workout.discardBody'), [
            { text: t('common.cancel'), style: 'cancel' },
            {
              text: t('workout.discard'),
              style: 'destructive',
              onPress: async () => {
                await discardSession(sessionId);
                useRestTimer.getState().skip();
                navigation.goBack();
              },
            },
          ]),
      },
      { text: t('common.cancel'), style: 'cancel' },
    ]);
  }, [navigation, sessionId, t]);

  useLayoutEffect(() => {
    navigation.setOptions({
      title: detail?.name ?? t('session.title'),
      headerRight: () => (
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <IconButton icon="more" label={t('session.menuTitle')} onPress={menu} />
          <Button compact label={t('session.finish')} onPress={finish} testID="finish-session" />
        </View>
      ),
    });
  }, [navigation, detail?.name, finish, menu, t]);

  if (!detail) {
    return <Screen>{null}</Screen>;
  }

  const patchLocalSet = (setId: string, p: Partial<SetLogRow>) =>
    setData(
      prev =>
        prev && {
          ...prev,
          detail: {
            ...prev.detail,
            slots: prev.detail.slots.map(slot => ({
              ...slot,
              sets: slot.sets.map(s => (s.id === setId ? { ...s, ...p } : s)),
            })),
          },
        },
    );

  const onChange = async (setId: string, values: Partial<SetValues>) => {
    patchLocalSet(setId, values);
    await updateSet(setId, values);
  };

  const onToggleDone = async (slot: SessionSlot, set: SetLogRow, values: SetValues) => {
    if (set.completedAt !== null) {
      await uncompleteSet(set.id);
      patchLocalSet(set.id, { completedAt: null, isPr: false });
      return;
    }
    if (values.reps <= 0) {
      Alert.alert(t('set.needRepsTitle'), t('set.needRepsBody'));
      return;
    }
    const at = Date.now();
    const result = await completeSet(set.id, values, at);
    patchLocalSet(set.id, { ...values, completedAt: at, isPr: result.isPr });
    if (result.isPr) {
      haptics.record();
      setPrBanner(
        t(result.kinds.includes('e1rm') ? 'session.prE1rm' : 'session.prReps', {
          name: slot.exercise.name,
          value: formatWeight(values.weightKg, unit),
          reps: values.reps,
        }),
      );
      setTimeout(() => setPrBanner(null), 4000);
    } else {
      haptics.success();
    }
    // Work out what comes next with this set counted as done.
    const slots = detail.slots.map(s => ({
      id: s.id,
      supersetGroup: s.supersetGroup,
      remaining: s.sets.filter(x => x.completedAt === null && x.id !== set.id).length,
    }));
    const step = afterSetCompleted(slots, slot.id);
    setNextSlotId(step.nextSlotId);
    if (step.startRest && values.type !== 'warmup') {
      const next = detail.slots.find(s => s.id === step.nextSlotId);
      startRest(slot.restSec, sessionId, next?.exercise.name);
    }
  };

  const onAddSet = async (slotId: string) => {
    await addSet(slotId);
    reload();
  };

  const onDeleteSet = (setId: string) =>
    Alert.alert(t('set.deleteTitle'), undefined, [
      { text: t('common.cancel'), style: 'cancel' },
      {
        text: t('common.delete'),
        style: 'destructive',
        onPress: async () => {
          await deleteSet(setId);
          reload();
        },
      },
    ]);

  const onRemoveSlot = (slot: SessionSlot) =>
    Alert.alert(t('session.removeExerciseTitle', { name: slot.exercise.name }), undefined, [
      { text: t('common.cancel'), style: 'cancel' },
      {
        text: t('common.remove'),
        style: 'destructive',
        onPress: async () => {
          await removeSlot(slot.id);
          reload();
        },
      },
    ]);

  const prevText = (exerciseId: string, index: number) => {
    const prev = data?.previous[exerciseId]?.[index];
    if (!prev) {
      return undefined;
    }
    return prev.weightKg > 0
      ? t('set.previous', { weight: formatWeight(prev.weightKg, unit), reps: prev.reps })
      : t('set.previousReps', { reps: prev.reps });
  };

  const totalDone = detail.slots.flatMap(s => s.sets).filter(s => s.completedAt !== null).length;

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <Screen>
        <View
          style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end' }}
        >
          <AppText
            variant="number"
            style={{ fontSize: 28, lineHeight: 34 }}
            accessibilityLabel={t('session.elapsed', {
              time: formatClock((now - detail.startedAt) / 1000),
            })}
          >
            {formatClock((now - detail.startedAt) / 1000)}
          </AppText>
          <AppText variant="meta" tone="muted">
            {t('session.setsDone', { count: totalDone })}
          </AppText>
        </View>
        {prBanner ? (
          <Card
            style={{ backgroundColor: colors.accentSoft, borderColor: colors.accent }}
            testID="pr-banner"
          >
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
              <Icon name="trophy" color={colors.accentText} size={20} />
              <AppText variant="bodyStrong" style={{ flex: 1 }} accessibilityLiveRegion="assertive">
                {prBanner}
              </AppText>
            </View>
          </Card>
        ) : null}
        {detail.slots.length === 0 ? (
          <AppText tone="muted" center>
            {t('session.emptyHint')}
          </AppText>
        ) : null}
        {detail.slots.map(slot => {
          let working = 0;
          const showWeight =
            slot.exercise.exerciseType !== 'duration' &&
            slot.exercise.exerciseType !== 'distance_duration';
          return (
            <Card
              key={slot.id}
              testID={`slot-${slot.exercise.slug ?? slot.exercise.id}`}
              style={
                slot.id === nextSlotId ? { borderColor: colors.accent, borderWidth: 1 } : undefined
              }
            >
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <View style={{ flex: 1 }}>
                  <AppText
                    variant="heading"
                    accessibilityRole="link"
                    onPress={() =>
                      navigation.navigate('ExerciseDetail', { exerciseId: slot.exerciseId })
                    }
                  >
                    {slot.exercise.name}
                  </AppText>
                  <AppText variant="caption" tone="muted">
                    {[
                      slot.supersetGroup ? t('routine.superset') : null,
                      slot.repMin
                        ? t('session.target', { min: slot.repMin, max: slot.repMax ?? slot.repMin })
                        : null,
                      t('session.restFor', { time: formatClock(slot.restSec) }),
                    ]
                      .filter(Boolean)
                      .join(' · ')}
                  </AppText>
                </View>
                <IconButton
                  icon="trash"
                  label={t('session.removeExerciseTitle', { name: slot.exercise.name })}
                  onPress={() => onRemoveSlot(slot)}
                />
              </View>
              <View
                style={{
                  flexDirection: 'row',
                  gap: 6,
                  paddingHorizontal: 4,
                  marginTop: spacing.sm,
                }}
              >
                <AppText variant="meta" tone="faint" style={{ width: 40, textAlign: 'center' }}>
                  {t('set.colSet')}
                </AppText>
                <AppText variant="meta" tone="faint" style={{ width: 64 }}>
                  {t('set.colPrevious')}
                </AppText>
                {showWeight ? (
                  <AppText variant="meta" tone="faint" style={{ flex: 1, textAlign: 'center' }}>
                    {t(`units.${unit}`)}
                  </AppText>
                ) : null}
                <AppText variant="meta" tone="faint" style={{ flex: 1, textAlign: 'center' }}>
                  {t('set.colReps')}
                </AppText>
                <AppText variant="meta" tone="faint" style={{ flex: 0.7, textAlign: 'center' }}>
                  {t('set.colRpe')}
                </AppText>
                <View style={{ width: 48 }} />
              </View>
              {slot.sets.map((set, i) => {
                if (set.type !== 'warmup') {
                  working += 1;
                }
                return (
                  <SetRow
                    key={set.id}
                    testID={`set-${slot.exercise.slug ?? slot.exercise.id}-${i}`}
                    set={set}
                    label={String(working)}
                    unit={unit}
                    showWeight={showWeight}
                    previous={prevText(slot.exerciseId, set.type === 'warmup' ? -1 : working - 1)}
                    onChange={values => onChange(set.id, values)}
                    onToggleDone={values => onToggleDone(slot, set, values)}
                    onDelete={() => onDeleteSet(set.id)}
                  />
                );
              })}
              <Button
                kind="ghost"
                compact
                icon="plus"
                label={t('session.addSet')}
                onPress={() => onAddSet(slot.id)}
                testID={`add-set-${slot.exercise.slug ?? slot.exercise.id}`}
              />
            </Card>
          );
        })}
        <Button
          kind="secondary"
          icon="plus"
          label={t('session.addExercise')}
          onPress={() => navigation.navigate('ExercisePicker', { mode: 'session', sessionId })}
          testID="session-add-exercise"
        />
      </Screen>
      <RestTimerBar sessionId={sessionId} />
    </View>
  );
}
