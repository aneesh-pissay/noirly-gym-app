import React, { useLayoutEffect } from 'react';
import { View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useFocusData } from '@/hooks/useAsync';
import { listJournal } from '@/db/repos/journal';
import { dayKeyToMs } from '@/domain/dates';
import { formatDate } from '@/i18n/format';
import type { RootScreenProps } from '@/navigation/types';
import { AppText, Card, EmptyState, IconButton, Screen } from '@/components/ui';

export const MOODS = ['😣', '🙁', '😐', '🙂', '😄'];

export function JournalScreen({ navigation }: RootScreenProps<'Journal'>) {
  const { t } = useTranslation();
  const { data } = useFocusData(() => listJournal());

  useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <IconButton
          icon="plus"
          label={t('journal.new')}
          onPress={() => navigation.navigate('JournalEdit')}
          testID="journal-new"
        />
      ),
    });
  }, [navigation, t]);

  return (
    <Screen>
      {data && data.length === 0 ? (
        <EmptyState title={t('journal.emptyTitle')} body={t('journal.emptyBody')} />
      ) : null}
      {data?.map(j => (
        <Card
          key={j.id}
          onPress={() => navigation.navigate('JournalEdit', { entryId: j.id })}
          accessibilityLabel={[
            formatDate(dayKeyToMs(j.date)),
            j.title,
            j.mood ? t('journal.moodValue', { mood: j.mood }) : null,
          ]
            .filter(Boolean)
            .join(', ')}
        >
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <AppText variant="caption" tone="muted">
              {formatDate(dayKeyToMs(j.date))}
              {j.sessionId ? ` · ${t('journal.linked')}` : ''}
            </AppText>
            {j.mood ? <AppText>{MOODS[j.mood - 1]}</AppText> : null}
          </View>
          {j.title ? <AppText variant="heading">{j.title}</AppText> : null}
          <AppText numberOfLines={3}>{j.body}</AppText>
        </Card>
      ))}
    </Screen>
  );
}
