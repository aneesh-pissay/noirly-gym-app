import React, { useLayoutEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useSettings } from '@/storage/settings';
import { useFocusData } from '@/hooks/useAsync';
import { getExercise } from '@/db/repos/exercises';
import { exerciseHistory, prSnapshotFor } from '@/db/repos/stats';
import { filterRange, type ChartRange } from '@/domain/summary';
import { fromKg, roundForDisplay } from '@/domain/units';
import { formatDate, formatNumber, formatWeight } from '@/i18n/format';
import type { RootScreenProps } from '@/navigation/types';
import { TrendChart } from '@/components/charts/TrendChart';
import { RangePicker } from '@/components/RangePicker';
import { PrSummary } from '@/components/PrSummary';
import { AppText, Card, Screen, SectionHeader } from '@/components/ui';

export function ExerciseProgressScreen({ navigation, route }: RootScreenProps<'ExerciseProgress'>) {
  const { exerciseId } = route.params;
  const { t } = useTranslation();
  const unit = useSettings(s => s.unit);
  const [range, setRange] = useState<ChartRange>('3m');
  const { data } = useFocusData(async () => {
    const [exercise, history, snapshot] = await Promise.all([
      getExercise(exerciseId),
      exerciseHistory(exerciseId),
      prSnapshotFor(exerciseId),
    ]);
    return { exercise, history, snapshot };
  }, [exerciseId]);

  useLayoutEffect(() => {
    navigation.setOptions({ title: data?.exercise?.name ?? t('exerciseProgress.title') });
  }, [navigation, data?.exercise?.name, t]);

  const points = filterRange(data?.history ?? [], range);
  const label = (ms: number) => formatDate(ms, 'short');
  const inUnit = (kg: number) => roundForDisplay(fromKg(kg, unit), 1);
  const fmt = (v: number) => formatNumber(v, 0);

  return (
    <Screen>
      <RangePicker value={range} onChange={setRange} />
      <Card>
        <SectionHeader title={t('exerciseProgress.e1rm', { unit: t(`units.${unit}`) })} />
        <TrendChart
          points={points.map(p => ({ value: inUnit(p.best1RM), label: label(p.date) }))}
          format={fmt}
          testID="chart-e1rm"
        />
      </Card>
      <Card>
        <SectionHeader title={t('exerciseProgress.topSet', { unit: t(`units.${unit}`) })} />
        <TrendChart
          points={points.map(p => ({ value: inUnit(p.topWeightKg), label: label(p.date) }))}
          format={fmt}
        />
      </Card>
      <Card>
        <SectionHeader title={t('exerciseProgress.volume', { unit: t(`units.${unit}`) })} />
        <TrendChart
          points={points.map(p => ({ value: inUnit(p.volumeKg), label: label(p.date) }))}
          format={fmt}
        />
      </Card>
      <Card>
        <SectionHeader title={t('exercise.records')} />
        {data?.snapshot && data.snapshot.best1RM > 0 ? (
          <PrSummary snapshot={data.snapshot} />
        ) : (
          <AppText tone="muted">{t('exercise.noRecords')}</AppText>
        )}
        {data?.history.length ? (
          <AppText variant="caption" tone="faint">
            {t('exerciseProgress.sessions', {
              count: data.history.length,
              best: formatWeight(Math.max(...data.history.map(h => h.best1RM)), unit),
            })}
          </AppText>
        ) : null}
      </Card>
    </Screen>
  );
}
