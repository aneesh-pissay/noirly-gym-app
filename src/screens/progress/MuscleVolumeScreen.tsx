import React from 'react';
import { useWindowDimensions, View } from 'react-native';
import { BarChart } from 'react-native-gifted-charts';
import { useTranslation } from 'react-i18next';
import { useTheme } from '@/theme/ThemeProvider';
import { fonts } from '@/theme/tokens';
import { useFocusData } from '@/hooks/useAsync';
import { muscleVolumeSince } from '@/db/repos/stats';
import { DAY_MS } from '@/domain/dates';
import { MUSCLE_REGIONS } from '@/domain/muscles';
import { formatNumber } from '@/i18n/format';
import { BodyMap, toIntensity } from '@/components/bodymap/BodyMap';
import { AppText, Card, Screen, SectionHeader } from '@/components/ui';

/** Hard sets per region over the last 7 days. Secondary muscles count half a set. */
export function MuscleVolumeScreen() {
  const { t } = useTranslation();
  const { colors, spacing } = useTheme();
  const { width } = useWindowDimensions();
  const { data } = useFocusData(() => muscleVolumeSince(Date.now() - 7 * DAY_MS));
  const volume = data ?? {};
  const rows = MUSCLE_REGIONS.map(r => ({ region: r, sets: volume[r] ?? 0 })).sort(
    (a, b) => b.sets - a.sets,
  );
  const max = Math.max(1, ...rows.map(r => r.sets));

  return (
    <Screen>
      <AppText tone="muted">{t('muscleVolume.explainer')}</AppText>
      <Card>
        <BodyMap intensity={toIntensity(volume, 20)} height={280} />
      </Card>
      <Card>
        <SectionHeader title={t('muscleVolume.setsPerMuscle')} />
        <View
          accessible
          accessibilityLabel={
            rows
              .filter(r => r.sets > 0)
              .map(r => `${t(`muscles.${r.region}`)} ${formatNumber(r.sets)}`)
              .join(', ') || t('chart.noData')
          }
        >
          <BarChart
            horizontal
            data={rows.map(r => ({
              value: r.sets,
              label: t(`muscles.${r.region}`),
              frontColor: colors.accent,
            }))}
            barWidth={14}
            spacing={18}
            height={Math.max(200, width - 80)}
            width={Math.max(200, width - 120)}
            maxValue={Math.ceil(max * 1.1)}
            noOfSections={4}
            yAxisColor={colors.border}
            xAxisColor={colors.border}
            rulesColor={colors.border}
            yAxisTextStyle={{ color: colors.textMuted, fontSize: 10, fontFamily: fonts.mono }}
            xAxisLabelTextStyle={{ color: colors.textMuted, fontSize: 10, fontFamily: fonts.mono }}
            shiftX={-10}
            disableScroll
          />
        </View>
        <View style={{ gap: spacing.xs, marginTop: spacing.md }}>
          {rows.map(r => (
            <View key={r.region} style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <AppText>{t(`muscles.${r.region}`)}</AppText>
              <AppText variant="bodyStrong">{formatNumber(r.sets)}</AppText>
            </View>
          ))}
        </View>
      </Card>
    </Screen>
  );
}
