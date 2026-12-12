import React from 'react';
import { View } from 'react-native';
import { useTranslation } from 'react-i18next';
import type { ChartRange } from '@/domain/summary';
import { Chip } from './ui';

const RANGES: ChartRange[] = ['4w', '3m', '1y', 'all'];

export function RangePicker({
  value,
  onChange,
}: {
  value: ChartRange;
  onChange: (r: ChartRange) => void;
}) {
  const { t } = useTranslation();
  return (
    <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
      {RANGES.map(r => (
        <Chip
          key={r}
          label={t(`range.${r}`)}
          selected={value === r}
          onPress={() => onChange(r)}
          testID={`range-${r}`}
        />
      ))}
    </View>
  );
}
