import React, { useEffect, useRef } from 'react';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useTheme } from '@/theme/ThemeProvider';
import { useRestTimer } from '@/state/restTimer';
import { useNow } from '@/hooks/useNow';
import { haptics } from '@/services/haptics';
import { formatClock } from '@/i18n/format';
import { AppText, Button } from '@/components/ui';

/** Countdown shown at the bottom of the live session while resting. */
export function RestTimerBar({ sessionId }: { sessionId: string }) {
  const { t } = useTranslation();
  const { colors, spacing, radius } = useTheme();
  const { endsAt, totalSec, adjust, skip, finish } = useRestTimer();
  const mine = endsAt !== null && useRestTimer.getState().sessionId === sessionId;
  const now = useNow(mine, 250);
  const remaining = mine && endsAt ? Math.max(0, (endsAt - now) / 1000) : 0;
  const fired = useRef<number | null>(null);

  useEffect(() => {
    if (mine && endsAt && remaining <= 0 && fired.current !== endsAt) {
      fired.current = endsAt;
      haptics.timerDone();
      finish();
    }
  }, [mine, endsAt, remaining, finish]);

  if (!mine) {
    return null;
  }
  const progress = totalSec > 0 ? Math.min(1, remaining / totalSec) : 0;
  return (
    <View
      testID="rest-timer"
      style={{
        backgroundColor: colors.backgroundDeep,
        borderTopWidth: StyleSheet.hairlineWidth,
        borderTopColor: colors.border,
        padding: spacing.md,
        gap: spacing.sm,
      }}
    >
      <View
        style={{
          height: 4,
          borderRadius: radius.pill,
          backgroundColor: colors.surfaceTrack,
          overflow: 'hidden',
        }}
      >
        <View style={{ width: `${progress * 100}%`, height: 4, backgroundColor: colors.accent }} />
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
        <View
          style={{ flex: 1 }}
          accessible
          accessibilityLiveRegion="polite"
          accessibilityLabel={t('rest.remaining', { time: formatClock(remaining) })}
        >
          <AppText variant="caption" tone="muted">
            {t('rest.label')}
          </AppText>
          <AppText variant="number" style={styles.clock} testID="rest-remaining">
            {formatClock(remaining)}
          </AppText>
        </View>
        <Button
          kind="secondary"
          compact
          label={t('rest.minus15')}
          onPress={() => adjust(-15)}
          testID="rest-minus"
        />
        <Button
          kind="secondary"
          compact
          label={t('rest.plus15')}
          onPress={() => adjust(15)}
          testID="rest-plus"
        />
        <Button kind="secondary" compact label={t('rest.skip')} onPress={skip} testID="rest-skip" />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  clock: { fontSize: 34, lineHeight: 40, letterSpacing: -1 },
});
