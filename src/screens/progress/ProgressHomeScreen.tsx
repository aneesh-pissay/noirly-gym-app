import React from 'react';
import { View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import { useTheme } from '@/theme/ThemeProvider';
import { useSettings } from '@/storage/settings';
import { useFocusData } from '@/hooks/useAsync';
import { listSessions } from '@/db/repos/sessions';
import { loggedExerciseIds, muscleVolumeSince } from '@/db/repos/stats';
import { getExercisesByIds } from '@/db/repos/exercises';
import { DAY_MS } from '@/domain/dates';
import { formatWeight } from '@/i18n/format';
import { BodyMap, toIntensity } from '@/components/bodymap/BodyMap';
import { AppText, Card, Divider, ListRow, Screen, SectionHeader, Stat } from '@/components/ui';

export function ProgressHomeScreen() {
  const { t } = useTranslation();
  const navigation = useNavigation();
  const { spacing } = useTheme();
  const unit = useSettings(s => s.unit);
  const { data } = useFocusData(async () => {
    const from = Date.now() - 7 * DAY_MS;
    const [week, volume, ids] = await Promise.all([
      listSessions({ from }),
      muscleVolumeSince(from),
      loggedExerciseIds(),
    ]);
    const logged = await getExercisesByIds(ids);
    logged.sort((a, b) => a.name.localeCompare(b.name));
    return { week: week.filter(s => s.endedAt !== null), volume, logged };
  });

  const week = data?.week ?? [];
  const totalVolume = week.reduce((sum, s) => sum + s.volumeKg, 0);
  const totalSets = week.reduce((sum, s) => sum + s.workingSets, 0);

  return (
    <Screen>
      <Card>
        <SectionHeader title={t('progress.last7Days')} />
        <View style={{ flexDirection: 'row', gap: spacing.md }}>
          <Stat label={t('progress.workouts')} value={String(week.length)} />
          <Stat label={t('summary.sets')} value={String(totalSets)} />
          <Stat label={t('summary.volume')} value={formatWeight(totalVolume, unit, 0)} />
        </View>
        {data ? (
          <View style={{ marginTop: spacing.md }}>
            <BodyMap intensity={toIntensity(data.volume, 20)} height={200} showLabels={false} />
          </View>
        ) : null}
      </Card>

      <Card>
        <ListRow
          icon="calendar"
          title={t('history.title')}
          onPress={() => navigation.navigate('History')}
          testID="open-history"
        />
        <Divider />
        <ListRow
          icon="trophy"
          title={t('prBoard.title')}
          onPress={() => navigation.navigate('PrBoard')}
        />
        <Divider />
        <ListRow
          icon="chart"
          title={t('muscleVolume.title')}
          onPress={() => navigation.navigate('MuscleVolume')}
        />
        <Divider />
        <ListRow
          icon="scale"
          title={t('bodyWeight.title')}
          onPress={() => navigation.navigate('BodyWeight')}
        />
        <Divider />
        <ListRow
          icon="book"
          title={t('journal.title')}
          onPress={() => navigation.navigate('Journal')}
        />
      </Card>

      <SectionHeader title={t('progress.exerciseCharts')} />
      {data && data.logged.length === 0 ? (
        <AppText tone="muted">{t('progress.noLogged')}</AppText>
      ) : null}
      {data?.logged.length ? (
        <Card>
          {data.logged.map((e, i) => (
            <View key={e.id}>
              {i > 0 ? <Divider /> : null}
              <ListRow
                title={e.name}
                onPress={() => navigation.navigate('ExerciseProgress', { exerciseId: e.id })}
              />
            </View>
          ))}
        </Card>
      ) : null}
    </Screen>
  );
}
