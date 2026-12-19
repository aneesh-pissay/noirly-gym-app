import React, { useState } from 'react';
import { Alert, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import { useTheme } from '@/theme/ThemeProvider';
import { useSettings } from '@/storage/settings';
import { useFocusData } from '@/hooks/useAsync';
import {
  deleteRoutine,
  duplicateRoutine,
  listRoutines,
  reorderRoutines,
  type RoutineSummary,
} from '@/db/repos/routines';
import { discardSession, getActiveSession, startSession } from '@/db/repos/sessions';
import { useRestTimer } from '@/state/restTimer';
import { requestNotificationPermission } from '@/services/notifications';
import { formatDuration } from '@/i18n/format';
import {
  AppText,
  Button,
  Card,
  EmptyState,
  Icon,
  IconButton,
  Screen,
  SectionHeader,
} from '@/components/ui';

export function WorkoutHomeScreen() {
  const { t } = useTranslation();
  const navigation = useNavigation();
  const { spacing, colors } = useTheme();
  const restDefault = useSettings(s => s.restDefaultSec);
  const [starting, setStarting] = useState(false);
  const { data, reload } = useFocusData(async () => {
    const [routines, active] = await Promise.all([listRoutines(), getActiveSession()]);
    return { routines, active };
  });
  const routines = data?.routines ?? [];
  const active = data?.active;

  const begin = async (routine?: RoutineSummary) => {
    if (active) {
      Alert.alert(t('workout.activeTitle'), t('workout.activeBody'));
      return;
    }
    setStarting(true);
    try {
      await requestNotificationPermission();
      const sessionId = await startSession({
        routineId: routine?.id,
        name: routine?.name ?? t('workout.emptyName'),
        defaultRestSec: restDefault,
      });
      navigation.navigate('LiveSession', { sessionId });
    } finally {
      setStarting(false);
    }
  };

  const discardActive = () => {
    if (!active) {
      return;
    }
    Alert.alert(t('workout.discardTitle'), t('workout.discardBody'), [
      { text: t('common.cancel'), style: 'cancel' },
      {
        text: t('workout.discard'),
        style: 'destructive',
        onPress: async () => {
          await discardSession(active.id);
          if (useRestTimer.getState().sessionId === active.id) {
            useRestTimer.getState().skip();
          }
          reload();
        },
      },
    ]);
  };

  const move = async (index: number, delta: number) => {
    const ids = routines.map(r => r.id);
    const target = index + delta;
    if (target < 0 || target >= ids.length) {
      return;
    }
    [ids[index], ids[target]] = [ids[target], ids[index]];
    await reorderRoutines(ids);
    reload();
  };

  const routineMenu = (r: RoutineSummary) => {
    Alert.alert(r.name, undefined, [
      {
        text: t('common.edit'),
        onPress: () => navigation.navigate('RoutineEdit', { routineId: r.id }),
      },
      {
        text: t('routine.duplicate'),
        onPress: async () => {
          await duplicateRoutine(r.id, t('routine.copyName', { name: r.name }));
          reload();
        },
      },
      {
        text: t('common.delete'),
        style: 'destructive',
        onPress: () =>
          Alert.alert(t('routine.deleteTitle', { name: r.name }), t('routine.deleteBody'), [
            { text: t('common.cancel'), style: 'cancel' },
            {
              text: t('common.delete'),
              style: 'destructive',
              onPress: async () => {
                await deleteRoutine(r.id);
                reload();
              },
            },
          ]),
      },
      { text: t('common.cancel'), style: 'cancel' },
    ]);
  };

  return (
    <Screen>
      {active ? (
        <Card
          style={{ borderColor: colors.accent, backgroundColor: colors.accentSoft }}
          testID="resume-card"
        >
          <AppText variant="heading">{t('workout.resumeTitle')}</AppText>
          <AppText tone="muted">
            {t('workout.resumeBody', {
              name: active.name,
              duration: formatDuration(Date.now() - active.startedAt),
            })}
          </AppText>
          <View style={{ flexDirection: 'row', gap: spacing.sm, marginTop: spacing.md }}>
            <Button
              label={t('workout.resume')}
              icon="play"
              onPress={() => navigation.navigate('LiveSession', { sessionId: active.id })}
              style={{ flex: 1 }}
              testID="resume-session"
            />
            <Button kind="secondary" label={t('workout.discard')} onPress={discardActive} />
          </View>
        </Card>
      ) : (
        <Button
          label={t('workout.startEmpty')}
          icon="plus"
          onPress={() => begin()}
          loading={starting}
          testID="start-empty"
        />
      )}

      <SectionHeader title={t('shedIt.sectionTitle')} />
      <Card
        onPress={() => navigation.navigate('ShedIt')}
        accessibilityLabel={t('shedIt.cardTitle')}
        testID="shedit-card"
      >
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
          <View style={{ flex: 1, gap: spacing.xxs }}>
            <AppText variant="heading">{t('shedIt.cardTitle')}</AppText>
            <AppText variant="caption" tone="muted">
              {t('shedIt.cardBody')}
            </AppText>
          </View>
          <Icon name="chevronRight" color={colors.textFaint} size={18} />
        </View>
      </Card>

      <SectionHeader
        title={t('workout.routines')}
        action={
          <IconButton
            icon="plus"
            label={t('routine.new')}
            onPress={() => navigation.navigate('RoutineEdit')}
            testID="new-routine"
          />
        }
      />
      {routines.length === 0 && data ? (
        <EmptyState title={t('routine.emptyTitle')} body={t('routine.emptyBody')} />
      ) : null}
      {routines.map((r, i) => (
        <Card key={r.id} testID={`routine-${r.name}`}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <View style={{ flex: 1 }}>
              <AppText variant="heading">{r.name}</AppText>
              <AppText variant="caption" tone="muted" numberOfLines={2}>
                {r.exerciseNames.join(', ') || t('routine.noExercises')}
              </AppText>
            </View>
            <IconButton
              icon="more"
              label={t('routine.options', { name: r.name })}
              onPress={() => routineMenu(r)}
            />
          </View>
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: spacing.sm,
              marginTop: spacing.sm,
            }}
          >
            <Button
              kind="secondary"
              label={t('routine.start')}
              icon="play"
              onPress={() => begin(r)}
              disabled={starting || r.itemCount === 0}
              style={{ flex: 1 }}
              testID={`start-routine-${r.name}`}
            />
            <IconButton
              icon="up"
              label={t('routine.moveUp', { name: r.name })}
              onPress={() => move(i, -1)}
              disabled={i === 0}
            />
            <IconButton
              icon="down"
              label={t('routine.moveDown', { name: r.name })}
              onPress={() => move(i, 1)}
              disabled={i === routines.length - 1}
            />
          </View>
        </Card>
      ))}
    </Screen>
  );
}
