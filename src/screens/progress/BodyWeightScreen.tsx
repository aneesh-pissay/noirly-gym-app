import React, { useState } from 'react';
import { Alert, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useTheme } from '@/theme/ThemeProvider';
import { useSettings } from '@/storage/settings';
import { useFocusData } from '@/hooks/useAsync';
import { deleteBodyWeight, listBodyWeight, logBodyWeight } from '@/db/repos/bodyWeight';
import { dayKeyToMs, todayKey } from '@/domain/dates';
import { filterRange, type ChartRange } from '@/domain/summary';
import { fromKg, parseDecimal, roundForDisplay, toKg } from '@/domain/units';
import { formatDate, formatNumber, formatWeight } from '@/i18n/format';
import { TrendChart } from '@/components/charts/TrendChart';
import { RangePicker } from '@/components/RangePicker';
import {
  Button,
  Card,
  IconButton,
  ListRow,
  Screen,
  SectionHeader,
  TextField,
} from '@/components/ui';

export function BodyWeightScreen() {
  const { t } = useTranslation();
  const { spacing } = useTheme();
  const unit = useSettings(s => s.unit);
  const [value, setValue] = useState('');
  const [error, setError] = useState<string | undefined>();
  const [range, setRange] = useState<ChartRange>('3m');
  const { data, reload } = useFocusData(() => listBodyWeight());

  const save = async () => {
    const n = parseDecimal(value);
    if (!Number.isFinite(n) || n <= 0 || n > 700) {
      setError(t('bodyWeight.invalid'));
      return;
    }
    await logBodyWeight(todayKey(), toKg(n, unit));
    setValue('');
    setError(undefined);
    reload();
  };

  const entries = data ?? [];
  const points = filterRange(
    [...entries]
      .map(e => ({ date: dayKeyToMs(e.date), kg: e.weightKg }))
      .sort((a, b) => a.date - b.date),
    range,
  );

  return (
    <Screen>
      <Card>
        <SectionHeader title={t('bodyWeight.today')} />
        <View style={{ flexDirection: 'row', gap: spacing.sm, alignItems: 'flex-end' }}>
          <View style={{ flex: 1 }}>
            <TextField
              testID="bodyweight-input"
              placeholder={t(`units.${unit}`)}
              keyboardType="decimal-pad"
              value={value}
              onChangeText={setValue}
              error={error}
              accessibilityLabel={t('bodyWeight.inputLabel', { unit: t(`units.${unit}`) })}
            />
          </View>
          <Button label={t('common.save')} onPress={save} testID="bodyweight-save" />
        </View>
      </Card>
      <RangePicker value={range} onChange={setRange} />
      <Card>
        <TrendChart
          points={points.map(p => ({
            value: roundForDisplay(fromKg(p.kg, unit), 1),
            label: formatDate(p.date, 'short'),
          }))}
          format={v => formatNumber(v)}
        />
      </Card>
      {entries.length ? (
        <Card>
          {[...entries].reverse().map(e => (
            <ListRow
              key={e.id}
              title={formatWeight(e.weightKg, unit)}
              subtitle={formatDate(dayKeyToMs(e.date))}
              right={
                <IconButton
                  icon="trash"
                  label={t('bodyWeight.delete', { date: formatDate(dayKeyToMs(e.date)) })}
                  onPress={() =>
                    Alert.alert(t('bodyWeight.deleteTitle'), undefined, [
                      { text: t('common.cancel'), style: 'cancel' },
                      {
                        text: t('common.delete'),
                        style: 'destructive',
                        onPress: async () => {
                          await deleteBodyWeight(e.id);
                          reload();
                        },
                      },
                    ])
                  }
                />
              }
            />
          ))}
        </Card>
      ) : null}
    </Screen>
  );
}
