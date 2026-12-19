import React from 'react';
import { View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { PR_REP_TARGETS, type PrSnapshot } from '@/domain/pr';
import { formatWeight } from '@/i18n/format';
import { useSettings } from '@/storage/settings';
import { useTheme } from '@/theme/ThemeProvider';
import { bestWeightForAtLeast } from '@/domain/pr';
import { AppText } from './ui';

/** Best e1RM plus the heaviest weight lifted for 1, 3, 5, 8, 10 and 12 reps. */
export function PrSummary({ snapshot }: { snapshot: PrSnapshot }) {
  const { t } = useTranslation();
  const { colors, spacing, radius } = useTheme();
  const unit = useSettings(s => s.unit);
  return (
    <View style={{ gap: spacing.sm }}>
      <AppText>
        {t('pr.bestE1rm')}:{' '}
        <AppText variant="bodyStrong" tone="accent">
          {snapshot.best1RM > 0 ? formatWeight(snapshot.best1RM, unit) : '–'}
        </AppText>
      </AppText>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
        {PR_REP_TARGETS.map(reps => {
          const w = bestWeightForAtLeast(snapshot, reps) ?? 0;
          return (
            <View
              key={reps}
              accessible
              accessibilityLabel={t('pr.repCell', {
                reps,
                value: w > 0 ? formatWeight(w, unit) : t('pr.none'),
              })}
              style={{
                minWidth: 92,
                flexGrow: 1,
                padding: spacing.sm,
                borderRadius: radius.md,
                backgroundColor: colors.surfaceRaised,
              }}
            >
              <AppText variant="caption" tone="muted">
                {t('pr.repLabel', { count: reps })}
              </AppText>
              <AppText variant="bodyStrong">{w > 0 ? formatWeight(w, unit) : '–'}</AppText>
            </View>
          );
        })}
      </View>
    </View>
  );
}
