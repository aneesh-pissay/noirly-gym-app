import React, { useLayoutEffect } from 'react';
import { View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useTheme } from '@/theme/ThemeProvider';
import { useSettings } from '@/storage/settings';
import { useFocusData } from '@/hooks/useAsync';
import { getSessionDetail, summaryFor } from '@/db/repos/sessions';
import { formatDuration, formatWeight } from '@/i18n/format';
import type { RootScreenProps } from '@/navigation/types';
import { BodyMap, toIntensity } from '@/components/bodymap/BodyMap';
import { AppText, Button, Card, Icon, Screen, SectionHeader, Stat } from '@/components/ui';

export function SessionSummaryScreen({ navigation, route }: RootScreenProps<'SessionSummary'>) {
  const { sessionId } = route.params;
  const { t } = useTranslation();
  const { colors, spacing } = useTheme();
  const unit = useSettings(s => s.unit);
  const { data } = useFocusData(async () => {
    const [summary, detail] = await Promise.all([
      summaryFor(sessionId),
      getSessionDetail(sessionId),
    ]);
    return { summary, detail };
  }, [sessionId]);

  useLayoutEffect(() => {
    navigation.setOptions({
      title: t('summary.title'),
      headerBackVisible: false,
      gestureEnabled: false,
    });
  }, [navigation, t]);

  const summary = data?.summary;
  const prs =
    data?.detail?.slots.flatMap(slot =>
      slot.sets
        .filter(s => s.isPr)
        .map(s => ({ id: s.id, name: slot.exercise.name, weightKg: s.weightKg, reps: s.reps })),
    ) ?? [];

  return (
    <Screen testID="session-summary">
      <View style={{ alignItems: 'center', gap: spacing.xs }}>
        <Icon name="trophy" size={40} color={colors.accentText} />
        <AppText variant="title" center>
          {t('summary.headline')}
        </AppText>
        <AppText tone="muted" center>
          {data?.detail?.name}
        </AppText>
      </View>
      {summary ? (
        <Card>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md }}>
            <Stat label={t('summary.duration')} value={formatDuration(summary.durationMs)} />
            <Stat label={t('summary.volume')} value={formatWeight(summary.volumeKg, unit, 0)} />
            <Stat label={t('summary.sets')} value={String(summary.workingSets)} />
            <Stat label={t('summary.prs')} value={String(summary.prCount)} />
          </View>
        </Card>
      ) : null}
      {prs.length ? (
        <Card>
          <SectionHeader title={t('summary.newRecords')} />
          {prs.map(p => (
            <AppText key={p.id}>
              {t('summary.prLine', {
                name: p.name,
                weight: formatWeight(p.weightKg, unit),
                reps: p.reps,
              })}
            </AppText>
          ))}
        </Card>
      ) : null}
      {summary ? (
        <Card>
          <SectionHeader title={t('summary.musclesWorked')} />
          <BodyMap intensity={toIntensity(summary.regionSets)} height={260} />
        </Card>
      ) : null}
      <Button
        kind="secondary"
        icon="book"
        label={t('summary.addJournal')}
        onPress={() => navigation.navigate('JournalEdit', { sessionId })}
        testID="summary-journal"
      />
      <Button
        label={t('common.done')}
        icon="check"
        onPress={() => navigation.popToTop()}
        testID="summary-done"
      />
    </Screen>
  );
}
