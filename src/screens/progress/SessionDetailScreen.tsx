import React, { useLayoutEffect, useState } from 'react';
import { Alert, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useTheme } from '@/theme/ThemeProvider';
import { useSettings } from '@/storage/settings';
import { useFocusData } from '@/hooks/useAsync';
import {
  addSet,
  completeSet,
  deleteSet,
  discardSession,
  getSessionDetail,
  recomputePrFlags,
  summaryFor,
  uncompleteSet,
  updateSessionMeta,
  updateSet,
} from '@/db/repos/sessions';
import { listJournal } from '@/db/repos/journal';
import { formatDate, formatDuration, formatTime, formatWeight } from '@/i18n/format';
import type { RootScreenProps } from '@/navigation/types';
import { SetRow, type SetValues } from '@/components/session/SetRow';
import { BodyMap, toIntensity } from '@/components/bodymap/BodyMap';
import {
  AppText,
  Button,
  Card,
  IconButton,
  ListRow,
  Screen,
  SectionHeader,
  Stat,
  TextField,
} from '@/components/ui';
import type { SetLogRow } from '@/db/schema';

export function SessionDetailScreen({ navigation, route }: RootScreenProps<'SessionDetail'>) {
  const { sessionId } = route.params;
  const { t } = useTranslation();
  const { spacing } = useTheme();
  const unit = useSettings(s => s.unit);
  const [name, setName] = useState<string | null>(null);
  const [notes, setNotes] = useState<string | null>(null);
  const { data, reload } = useFocusData(async () => {
    const [detail, summary, journal] = await Promise.all([
      getSessionDetail(sessionId),
      summaryFor(sessionId),
      listJournal(),
    ]);
    return { detail, summary, journal: journal.filter(j => j.sessionId === sessionId) };
  }, [sessionId]);
  const detail = data?.detail;

  const remove = () =>
    Alert.alert(t('sessionDetail.deleteTitle'), t('sessionDetail.deleteBody'), [
      { text: t('common.cancel'), style: 'cancel' },
      {
        text: t('common.delete'),
        style: 'destructive',
        onPress: async () => {
          const exerciseIds = [...new Set(detail?.slots.map(s => s.exerciseId) ?? [])];
          await discardSession(sessionId);
          for (const id of exerciseIds) {
            await recomputePrFlags(id);
          }
          navigation.goBack();
        },
      },
    ]);

  useLayoutEffect(() => {
    navigation.setOptions({
      title: t('sessionDetail.title'),
      headerRight: () => (
        <IconButton icon="trash" label={t('sessionDetail.deleteTitle')} onPress={remove} />
      ),
    });
  });

  if (!detail) {
    return <Screen>{null}</Screen>;
  }

  const saveMeta = async () => {
    await updateSessionMeta(sessionId, {
      name: (name ?? detail.name).trim() || detail.name,
      notes: (notes ?? detail.notes ?? '').trim() || null,
    });
  };

  const onChange = async (set: SetLogRow, values: Partial<SetValues>) => {
    await updateSet(set.id, values);
    await recomputePrFlags(set.exerciseId);
    reload();
  };

  const onToggle = async (set: SetLogRow, values: SetValues) => {
    if (set.completedAt !== null) {
      await uncompleteSet(set.id);
    } else {
      await completeSet(set.id, values, detail.endedAt ?? detail.startedAt);
    }
    await recomputePrFlags(set.exerciseId);
    reload();
  };

  const onDelete = (set: SetLogRow) =>
    Alert.alert(t('set.deleteTitle'), undefined, [
      { text: t('common.cancel'), style: 'cancel' },
      {
        text: t('common.delete'),
        style: 'destructive',
        onPress: async () => {
          await deleteSet(set.id);
          await recomputePrFlags(set.exerciseId);
          reload();
        },
      },
    ]);

  const summary = data?.summary;
  return (
    <Screen>
      <TextField
        label={t('sessionDetail.name')}
        value={name ?? detail.name}
        onChangeText={setName}
        onEndEditing={saveMeta}
      />
      <AppText tone="muted">
        {t('sessionDetail.when', {
          date: formatDate(detail.startedAt, 'long'),
          time: formatTime(detail.startedAt),
          duration: formatDuration((detail.endedAt ?? detail.startedAt) - detail.startedAt),
        })}
      </AppText>
      {summary ? (
        <Card>
          <View style={{ flexDirection: 'row', gap: spacing.md }}>
            <Stat label={t('summary.volume')} value={formatWeight(summary.volumeKg, unit, 0)} />
            <Stat label={t('summary.sets')} value={String(summary.workingSets)} />
            <Stat label={t('summary.prs')} value={String(summary.prCount)} />
          </View>
          <View style={{ marginTop: spacing.md }}>
            <BodyMap intensity={toIntensity(summary.regionSets)} height={180} showLabels={false} />
          </View>
        </Card>
      ) : null}

      {detail.slots.map(slot => {
        let working = 0;
        return (
          <Card key={slot.id}>
            <AppText
              variant="heading"
              accessibilityRole="link"
              onPress={() => navigation.navigate('ExerciseDetail', { exerciseId: slot.exerciseId })}
            >
              {slot.exercise.name}
            </AppText>
            {slot.sets.map(set => {
              if (set.type !== 'warmup') {
                working += 1;
              }
              return (
                <SetRow
                  key={set.id}
                  set={set}
                  label={String(working)}
                  unit={unit}
                  showWeight={slot.exercise.exerciseType !== 'duration'}
                  onChange={v => onChange(set, v)}
                  onToggleDone={v => onToggle(set, v)}
                  onDelete={() => onDelete(set)}
                />
              );
            })}
            <Button
              kind="ghost"
              compact
              icon="plus"
              label={t('session.addSet')}
              onPress={async () => {
                await addSet(slot.id);
                reload();
              }}
            />
          </Card>
        );
      })}

      <TextField
        label={t('sessionDetail.notes')}
        value={notes ?? detail.notes ?? ''}
        onChangeText={setNotes}
        onEndEditing={saveMeta}
        multiline
      />

      <SectionHeader title={t('journal.title')} />
      {data?.journal.map(j => (
        <ListRow
          key={j.id}
          icon="book"
          title={j.title ?? formatDate(Date.parse(`${j.date}T12:00:00`))}
          subtitle={j.body.slice(0, 80)}
          onPress={() => navigation.navigate('JournalEdit', { entryId: j.id })}
        />
      ))}
      <Button
        kind="secondary"
        icon="book"
        label={t('summary.addJournal')}
        onPress={() => navigation.navigate('JournalEdit', { sessionId })}
      />
    </Screen>
  );
}
