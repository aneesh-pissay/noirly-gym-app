import React, { useMemo, useState } from 'react';
import { Pressable, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useTheme } from '@/theme/ThemeProvider';
import { useSettings } from '@/storage/settings';
import { useFocusData } from '@/hooks/useAsync';
import { listSessions } from '@/db/repos/sessions';
import { monthGrid, startOfMonth, toDayKey } from '@/domain/dates';
import {
  formatDate,
  formatDuration,
  formatMonth,
  formatWeight,
  weekdayLabels,
} from '@/i18n/format';
import type { RootScreenProps } from '@/navigation/types';
import { AppText, Card, Divider, EmptyState, IconButton, ListRow, Screen } from '@/components/ui';

export function HistoryScreen({ navigation }: RootScreenProps<'History'>) {
  const { t } = useTranslation();
  const { colors, radius, spacing } = useTheme();
  const unit = useSettings(s => s.unit);
  const today = new Date();
  const [month, setMonth] = useState({ y: today.getFullYear(), m: today.getMonth() });
  const [selectedDay, setSelectedDay] = useState<string | null>(null);

  const { data } = useFocusData(async () => {
    const from = startOfMonth(month.y, month.m);
    const to = startOfMonth(month.m === 11 ? month.y + 1 : month.y, (month.m + 1) % 12);
    return (await listSessions({ from, to })).filter(s => s.endedAt !== null);
  }, [month.y, month.m]);

  const byDay = useMemo(() => {
    const map: Record<string, number> = {};
    for (const s of data ?? []) {
      const key = toDayKey(s.startedAt);
      map[key] = (map[key] ?? 0) + 1;
    }
    return map;
  }, [data]);

  const grid = monthGrid(month.y, month.m);
  const weekdays = weekdayLabels();
  const shift = (delta: number) => {
    setSelectedDay(null);
    setMonth(prev => {
      const total = prev.y * 12 + prev.m + delta;
      return { y: Math.floor(total / 12), m: total % 12 };
    });
  };

  const list = (data ?? []).filter(s => !selectedDay || toDayKey(s.startedAt) === selectedDay);

  return (
    <Screen>
      <Card>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <IconButton icon="chevronLeft" label={t('history.prevMonth')} onPress={() => shift(-1)} />
          <AppText variant="heading" center style={{ flex: 1 }} accessibilityRole="header">
            {formatMonth(month.y, month.m)}
          </AppText>
          <IconButton icon="chevronRight" label={t('history.nextMonth')} onPress={() => shift(1)} />
        </View>
        <View style={{ flexDirection: 'row', marginTop: spacing.sm }}>
          {weekdays.map(d => (
            <AppText key={d} variant="caption" tone="faint" center style={{ flex: 1 }}>
              {d}
            </AppText>
          ))}
        </View>
        {grid.map((week, wi) => (
          <View key={wi} style={{ flexDirection: 'row' }}>
            {week.map((day, di) => {
              if (!day) {
                return <View key={di} style={{ flex: 1, height: 44 }} />;
              }
              const count = byDay[day] ?? 0;
              const selected = selectedDay === day;
              const dayNum = Number(day.slice(8));
              return (
                <Pressable
                  key={di}
                  onPress={() => setSelectedDay(selected ? null : day)}
                  accessibilityRole="button"
                  accessibilityState={{ selected }}
                  accessibilityLabel={t('history.dayLabel', { day: dayNum, count })}
                  style={{ flex: 1, height: 44, alignItems: 'center', justifyContent: 'center' }}
                >
                  <View
                    style={{
                      width: 36,
                      height: 36,
                      borderRadius: radius.pill,
                      alignItems: 'center',
                      justifyContent: 'center',
                      backgroundColor: count ? colors.accent : 'transparent',
                      borderWidth: selected ? 2 : 0,
                      borderColor: colors.text,
                    }}
                  >
                    <AppText
                      variant="caption"
                      style={{
                        color: count ? colors.onAccent : colors.text,
                        fontWeight: count ? '700' : '400',
                      }}
                    >
                      {dayNum}
                    </AppText>
                  </View>
                </Pressable>
              );
            })}
          </View>
        ))}
      </Card>

      {data && list.length === 0 ? (
        <EmptyState
          title={t('history.emptyTitle')}
          body={selectedDay ? t('history.emptyDay') : t('history.emptyMonth')}
        />
      ) : null}
      {list.length ? (
        <Card>
          {list.map((s, i) => (
            <View key={s.id}>
              {i > 0 ? <Divider /> : null}
              <ListRow
                testID={`history-${i}`}
                title={s.name}
                subtitle={t('history.line', {
                  date: formatDate(s.startedAt),
                  duration: formatDuration((s.endedAt ?? s.startedAt) - s.startedAt),
                  sets: s.workingSets,
                  volume: formatWeight(s.volumeKg, unit, 0),
                })}
                onPress={() => navigation.navigate('SessionDetail', { sessionId: s.id })}
              />
            </View>
          ))}
        </Card>
      ) : null}
    </Screen>
  );
}
