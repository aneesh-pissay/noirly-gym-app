import React, { useEffect, useState } from 'react';
import { Alert, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useTheme } from '@/theme/ThemeProvider';
import { deleteJournalEntry, getJournalEntry, saveJournalEntry } from '@/db/repos/journal';
import { listSessions, type SessionListItem } from '@/db/repos/sessions';
import { DAY_MS, dayKeyToMs, toDayKey, todayKey } from '@/domain/dates';
import { formatDate } from '@/i18n/format';
import type { RootScreenProps } from '@/navigation/types';
import {
  AppText,
  Button,
  Card,
  Chip,
  IconButton,
  Screen,
  SectionHeader,
  TextField,
} from '@/components/ui';
import { MOODS } from './JournalScreen';

export function JournalEditScreen({ navigation, route }: RootScreenProps<'JournalEdit'>) {
  const entryId = route.params?.entryId;
  const { t } = useTranslation();
  const { spacing } = useTheme();
  const [date, setDate] = useState(todayKey());
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [mood, setMood] = useState<number | null>(null);
  const [sessionId, setSessionId] = useState<string | null>(route.params?.sessionId ?? null);
  const [sessions, setSessions] = useState<SessionListItem[]>([]);
  const [error, setError] = useState<string | undefined>();

  useEffect(() => {
    navigation.setOptions({
      title: entryId ? t('journal.editTitle') : t('journal.newTitle'),
      headerRight: entryId
        ? () => (
            <IconButton
              icon="trash"
              label={t('journal.delete')}
              onPress={() =>
                Alert.alert(t('journal.deleteTitle'), undefined, [
                  { text: t('common.cancel'), style: 'cancel' },
                  {
                    text: t('common.delete'),
                    style: 'destructive',
                    onPress: async () => {
                      await deleteJournalEntry(entryId);
                      navigation.goBack();
                    },
                  },
                ])
              }
            />
          )
        : undefined,
    });
  }, [entryId, navigation, t]);

  useEffect(() => {
    listSessions({ from: Date.now() - 60 * DAY_MS }).then(list =>
      setSessions(list.filter(s => s.endedAt !== null)),
    );
    if (entryId) {
      getJournalEntry(entryId).then(e => {
        if (e) {
          setDate(e.date);
          setTitle(e.title ?? '');
          setBody(e.body);
          setMood(e.mood ?? null);
          setSessionId(e.sessionId ?? null);
        }
      });
    } else if (route.params?.sessionId) {
      // Date the entry on the day of the linked workout.
      listSessions({}).then(list => {
        const s = list.find(x => x.id === route.params?.sessionId);
        if (s) {
          setDate(toDayKey(s.startedAt));
        }
      });
    }
  }, [entryId, route.params?.sessionId]);

  const shiftDate = (days: number) => setDate(toDayKey(dayKeyToMs(date) + days * DAY_MS));

  const save = async () => {
    if (!body.trim()) {
      setError(t('journal.errors.body'));
      return;
    }
    await saveJournalEntry({ date, title, body: body.trim(), mood, sessionId }, entryId);
    navigation.goBack();
  };

  const linked = sessions.find(s => s.id === sessionId);
  const recent = sessions.slice(0, 6);

  return (
    <Screen>
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        <IconButton icon="chevronLeft" label={t('journal.prevDay')} onPress={() => shiftDate(-1)} />
        <AppText variant="heading" center style={{ flex: 1 }}>
          {formatDate(dayKeyToMs(date), 'long')}
        </AppText>
        <IconButton
          icon="chevronRight"
          label={t('journal.nextDay')}
          onPress={() => shiftDate(1)}
          disabled={date >= todayKey()}
        />
      </View>

      <TextField label={t('journal.entryTitle')} value={title} onChangeText={setTitle} />
      <TextField
        testID="journal-body"
        label={t('journal.entry')}
        value={body}
        onChangeText={v => {
          setBody(v);
          setError(undefined);
        }}
        error={error}
        multiline
      />

      <Card>
        <SectionHeader title={t('journal.mood')} />
        <View style={{ flexDirection: 'row', gap: spacing.sm, flexWrap: 'wrap' }}>
          {MOODS.map((emoji, i) => (
            <Chip
              key={i}
              label={`${emoji} ${i + 1}`}
              selected={mood === i + 1}
              onPress={() => setMood(mood === i + 1 ? null : i + 1)}
              testID={`mood-${i + 1}`}
            />
          ))}
        </View>
      </Card>

      <Card>
        <SectionHeader title={t('journal.linkedWorkout')} />
        {linked ? (
          <AppText>
            {linked.name} · {formatDate(linked.startedAt)}
          </AppText>
        ) : (
          <AppText tone="muted">{t('journal.noLink')}</AppText>
        )}
        <View
          style={{ flexDirection: 'row', gap: spacing.sm, flexWrap: 'wrap', marginTop: spacing.sm }}
        >
          {recent.map(s => (
            <Chip
              key={s.id}
              label={`${s.name} · ${formatDate(s.startedAt, 'short')}`}
              selected={sessionId === s.id}
              onPress={() => setSessionId(sessionId === s.id ? null : s.id)}
            />
          ))}
        </View>
      </Card>

      <Button label={t('common.save')} icon="check" onPress={save} testID="journal-save" />
    </Screen>
  );
}
