import React from 'react';
import { useWindowDimensions, View } from 'react-native';
import { LineChart } from 'react-native-gifted-charts';
import { useTranslation } from 'react-i18next';
import { useTheme } from '@/theme/ThemeProvider';
import { fonts } from '@/theme/tokens';
import { AppText } from '@/components/ui';

export type TrendPoint = { value: number; label: string };

type Props = {
  points: TrendPoint[];
  /** Formats a y value for the axis and the screen-reader summary. */
  format: (value: number) => string;
  height?: number;
  /** Horizontal padding around the chart, used to size it to the screen. */
  inset?: number;
  testID?: string;
};

/** A simple line chart that also describes its first, last and best values to screen readers. */
export function TrendChart({ points, format, height = 180, inset = 64, testID }: Props) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const { width } = useWindowDimensions();
  if (points.length === 0) {
    return (
      <AppText tone="muted" testID={testID}>
        {t('chart.noData')}
      </AppText>
    );
  }
  const values = points.map(p => p.value);
  const best = Math.max(...values);
  const chartWidth = Math.max(200, width - inset - 40);
  const spacing =
    points.length > 1 ? Math.max(8, Math.min(48, (chartWidth - 20) / (points.length - 1))) : 40;
  // Show at most ~6 x labels so they do not overlap.
  const every = Math.max(1, Math.ceil(points.length / 6));
  const data = points.map((p, i) => ({ value: p.value, label: i % every === 0 ? p.label : '' }));
  return (
    <View
      testID={testID}
      accessible
      accessibilityLabel={t('chart.summary', {
        count: points.length,
        first: format(values[0]),
        last: format(values[values.length - 1]),
        best: format(best),
      })}
    >
      <LineChart
        data={data}
        width={chartWidth}
        height={height}
        spacing={spacing}
        initialSpacing={10}
        endSpacing={10}
        color={colors.accent}
        thickness={2}
        dataPointsColor={colors.accent}
        dataPointsRadius={3}
        hideDataPoints={points.length > 40}
        noOfSections={4}
        maxValue={best > 0 ? best * 1.1 : 1}
        yAxisColor={colors.border}
        xAxisColor={colors.border}
        rulesColor={colors.border}
        yAxisTextStyle={{ color: colors.textMuted, fontSize: 11, fontFamily: fonts.mono }}
        xAxisLabelTextStyle={{ color: colors.textMuted, fontSize: 10, fontFamily: fonts.mono }}
        formatYLabel={label => format(Number(label))}
        yAxisLabelWidth={52}
        disableScroll={points.length * spacing < chartWidth}
      />
    </View>
  );
}
