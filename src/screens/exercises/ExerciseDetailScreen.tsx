import React, { useLayoutEffect, useState } from 'react';
import { Alert, View } from 'react-native';
import { useIsFocused } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import { useTheme } from '@/theme/ThemeProvider';
import { useSettings } from '@/storage/settings';
import { useFocusData } from '@/hooks/useAsync';
import { getExercise, setArchived, setCustomMedia } from '@/db/repos/exercises';
import { exerciseHistory, prSnapshotFor } from '@/db/repos/stats';
import { deleteStoredMedia, pickAndStoreMedia } from '@/services/media';
import { refreshCatalog } from '@/state/catalog';
import { toRegions } from '@/domain/summary';
import { formatDate, formatWeight } from '@/i18n/format';
import type { RootScreenProps } from '@/navigation/types';
import { ExerciseArt } from '@/components/ExerciseArt';
import { BodyMap } from '@/components/bodymap/BodyMap';
import { CoachSlot } from '@/components/coach/CoachSlot';
import { PrSummary } from '@/components/PrSummary';
import {
  AppText,
  Button,
  Card,
  Chip,
  IconButton,
  ListRow,
  Screen,
  SectionHeader,
} from '@/components/ui';

export function ExerciseDetailScreen({ navigation, route }: RootScreenProps<'ExerciseDetail'>) {
  const { exerciseId } = route.params;
  const { t } = useTranslation();
  const { spacing } = useTheme();
  const unit = useSettings(s => s.unit);
  const focused = useIsFocused();
  const [busy, setBusy] = useState(false);
  const { data, reload } = useFocusData(async () => {
    const [exercise, history, snapshot] = await Promise.all([
      getExercise(exerciseId),
      exerciseHistory(exerciseId),
      prSnapshotFor(exerciseId),
    ]);
    return { exercise, history, snapshot };
  }, [exerciseId]);
  const exercise = data?.exercise;

  useLayoutEffect(() => {
    navigation.setOptions({
      title: exercise?.name ?? '',
      headerRight:
        exercise?.source === 'custom'
          ? () => (
              <IconButton
                icon="edit"
                label={t('common.edit')}
                onPress={() => navigation.navigate('CustomExercise', { exerciseId })}
                testID="edit-custom-exercise"
              />
            )
          : undefined,
    });
  }, [navigation, exercise, exerciseId, t]);

  if (!exercise) {
    return <Screen>{null}</Screen>;
  }

  const changeMedia = async () => {
    setBusy(true);
    try {
      const picked = await pickAndStoreMedia();
      if (picked) {
        await deleteStoredMedia(exercise.customMediaUri);
        await setCustomMedia(exercise.id, picked);
        await refreshCatalog();
        await reload();
      }
    } catch {
      Alert.alert(t('media.errorTitle'), t('media.errorBody'));
    } finally {
      setBusy(false);
    }
  };

  const resetMedia = async () => {
    await deleteStoredMedia(exercise.customMediaUri);
    await setCustomMedia(exercise.id, null);
    await refreshCatalog();
    await reload();
  };

  const toggleArchive = () => {
    Alert.alert(
      exercise.archived ? t('exercise.restoreTitle') : t('exercise.archiveTitle'),
      exercise.archived ? t('exercise.restoreBody') : t('exercise.archiveBody'),
      [
        { text: t('common.cancel'), style: 'cancel' },
        {
          text: exercise.archived ? t('exercise.restore') : t('exercise.archive'),
          style: exercise.archived ? 'default' : 'destructive',
          onPress: async () => {
            await setArchived(exercise.id, !exercise.archived);
            await refreshCatalog();
            await reload();
          },
        },
      ],
    );
  };

  const recent = [...(data?.history ?? [])].reverse().slice(0, 8);
  const primary = toRegions(exercise.primaryMuscles);
  const secondary = toRegions(exercise.secondaryMuscles);

  return (
    <Screen>
      <View style={{ alignItems: 'center', gap: spacing.sm }}>
        <ExerciseArt exercise={exercise} size={300} active={focused} />
        <View
          style={{
            flexDirection: 'row',
            gap: spacing.sm,
            flexWrap: 'wrap',
            justifyContent: 'center',
          }}
        >
          <Button
            kind="secondary"
            compact
            icon="image"
            label={exercise.customMediaUri ? t('media.change') : t('media.add')}
            onPress={changeMedia}
            loading={busy}
            testID="change-media"
          />
          {exercise.customMediaUri ? (
            <Button
              kind="ghost"
              compact
              label={exercise.source === 'wg' ? t('media.resetDefault') : t('media.remove')}
              onPress={resetMedia}
              testID="reset-media"
            />
          ) : null}
        </View>
      </View>

      <CoachSlot exerciseId={exercise.id} />

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
        {exercise.equipment.map(eq => (
          <Chip key={eq} label={t(`equipment.${eq}`, { defaultValue: eq })} />
        ))}
        {exercise.benchType !== 'none' ? <Chip label={t(`bench.${exercise.benchType}`)} /> : null}
        {exercise.isFloor ? <Chip label={t('exercise.floor')} /> : null}
        {exercise.isUnilateral ? <Chip label={t('exercise.unilateral')} /> : null}
        {exercise.archived ? <Chip label={t('exercise.archived')} /> : null}
      </View>

      <Card>
        <SectionHeader title={t('exercise.muscles')} />
        <AppText>
          {primary.map(m => t(`muscles.${m}`)).join(', ') || t('exercise.noMuscles')}
        </AppText>
        {secondary.length ? (
          <AppText tone="muted" variant="caption">
            {t('exercise.secondary')}: {secondary.map(m => t(`muscles.${m}`)).join(', ')}
          </AppText>
        ) : null}
        <View style={{ marginTop: spacing.md }}>
          <BodyMap selected={primary} secondary={secondary} height={200} showLabels={false} />
        </View>
      </Card>

      <Card>
        <SectionHeader title={t('exercise.instructions')} />
        {exercise.instructions?.length ? (
          exercise.instructions.map((line, i) => (
            <AppText key={i}>
              {i + 1}. {line}
            </AppText>
          ))
        ) : (
          <AppText tone="muted">{t('exercise.noInstructions')}</AppText>
        )}
      </Card>

      <Card>
        <SectionHeader title={t('exercise.records')} />
        {data?.snapshot && data.snapshot.best1RM > 0 ? (
          <PrSummary snapshot={data.snapshot} />
        ) : (
          <AppText tone="muted">{t('exercise.noRecords')}</AppText>
        )}
      </Card>

      <Card>
        <SectionHeader
          title={t('exercise.history')}
          action={
            recent.length ? (
              <Button
                kind="ghost"
                compact
                icon="chart"
                label={t('exercise.charts')}
                onPress={() => navigation.navigate('ExerciseProgress', { exerciseId })}
              />
            ) : undefined
          }
        />
        {recent.length ? (
          recent.map(p => (
            <ListRow
              key={p.sessionId}
              title={formatDate(p.date)}
              subtitle={t('exercise.historyLine', {
                top: formatWeight(p.topWeightKg, unit),
                e1rm: formatWeight(p.best1RM, unit),
                volume: formatWeight(p.volumeKg, unit, 0),
              })}
              onPress={() => navigation.navigate('SessionDetail', { sessionId: p.sessionId })}
            />
          ))
        ) : (
          <AppText tone="muted">{t('exercise.noHistory')}</AppText>
        )}
      </Card>

      {exercise.source === 'custom' ? (
        <Button
          kind={exercise.archived ? 'secondary' : 'danger'}
          label={exercise.archived ? t('exercise.restore') : t('exercise.archive')}
          onPress={toggleArchive}
          testID="archive-exercise"
        />
      ) : null}
    </Screen>
  );
}
