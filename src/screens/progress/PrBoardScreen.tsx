import React, { useState } from 'react';
import { View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useTheme } from '@/theme/ThemeProvider';
import { useSettings } from '@/storage/settings';
import { useFocusData } from '@/hooks/useAsync';
import { prBoard } from '@/db/repos/stats';
import { bestWeightForAtLeast, PR_REP_TARGETS } from '@/domain/pr';
import { normalizeText } from '@/domain/myGym';
import { formatDate, formatWeight } from '@/i18n/format';
import type { RootScreenProps } from '@/navigation/types';
import { AppText, Card, EmptyState, Screen, TextField } from '@/components/ui';

export function PrBoardScreen({ navigation }: RootScreenProps<'PrBoard'>) {
  const { t } = useTranslation();
  const { spacing } = useTheme();
  const unit = useSettings(s => s.unit);
  const [query, setQuery] = useState('');
  const { data } = useFocusData(() => prBoard());
  const rows = (data ?? []).filter(
    r => !query || normalizeText(r.name).includes(normalizeText(query)),
  );

  return (
    <Screen>
      <TextField placeholder={t('prBoard.search')} value={query} onChangeText={setQuery} />
      {data && data.length === 0 ? (
        <EmptyState title={t('prBoard.emptyTitle')} body={t('prBoard.emptyBody')} />
      ) : null}
      {rows.map(r => (
        <Card
          key={r.exerciseId}
          onPress={() => navigation.navigate('ExerciseProgress', { exerciseId: r.exerciseId })}
          accessibilityLabel={`${r.name}, ${t('pr.bestE1rm')} ${formatWeight(
            r.snapshot.best1RM,
            unit,
          )}`}
        >
          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'space-between',
              alignItems: 'baseline',
            }}
          >
            <AppText variant="heading" style={{ flex: 1 }}>
              {r.name}
            </AppText>
            <AppText variant="bodyStrong" tone="accent">
              {formatWeight(r.snapshot.best1RM, unit)}
            </AppText>
          </View>
          <AppText variant="caption" tone="faint">
            {t('prBoard.lastDone', { date: formatDate(r.lastDone) })}
          </AppText>
          <View
            style={{
              flexDirection: 'row',
              flexWrap: 'wrap',
              gap: spacing.md,
              marginTop: spacing.sm,
            }}
          >
            {PR_REP_TARGETS.map(reps => {
              const w = bestWeightForAtLeast(r.snapshot, reps) ?? 0;
              return (
                <View key={reps} style={{ minWidth: 70 }}>
                  <AppText variant="caption" tone="muted">
                    {t('pr.repLabel', { count: reps })}
                  </AppText>
                  <AppText variant="bodyStrong">{w > 0 ? formatWeight(w, unit) : '–'}</AppText>
                </View>
              );
            })}
          </View>
        </Card>
      ))}
    </Screen>
  );
}
