import React, { useLayoutEffect } from 'react';
import { View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useTheme } from '@/theme/ThemeProvider';
import { AppText, Card, Divider, EmptyState, Icon, ListRow, Screen } from '@/components/ui';
import type { RootScreenProps } from '@/navigation/types';
import { shedItDay, type ShedItBlock, type ShedItExercise } from '@/data/shed-it';

export function ShedItDayScreen({ route, navigation }: RootScreenProps<'ShedItDay'>) {
  const { t } = useTranslation();
  const { colors, spacing } = useTheme();
  const { week, day } = route.params;
  const data = shedItDay(week, day);

  useLayoutEffect(() => {
    navigation.setOptions({ title: t('shedIt.weekDay', { week, day }) });
  }, [navigation, t, week, day]);

  if (!data) {
    return (
      <Screen>
        <EmptyState title={t('shedIt.missingDay')} />
      </Screen>
    );
  }

  const blockTitle = (b: ShedItBlock, i: number) =>
    b.kind === 'tabata'
      ? t('shedIt.blockTabata', { n: i + 1 })
      : t('shedIt.blockCircuit', { n: i + 1, work: b.workSec, rest: b.restSec });

  const videoNote = (e: ShedItExercise) => {
    if (e.video === null) {
      return t('shedIt.noVideo');
    }
    return e.video.source === 'cult' ? t('shedIt.videoCult') : t('shedIt.videoOther');
  };

  return (
    <Screen>
      <View style={{ gap: spacing.xs }}>
        <AppText variant="title">{t(`shedIt.focus.${data.focus}`)}</AppText>
        <AppText variant="meta" tone="faint">
          {t('shedIt.sessionMeta', { minutes: data.minutes, session: data.session })}
        </AppText>
      </View>
      {data.blocks.map((block, b) => (
        <Card key={b} testID={`shedit-block-${b + 1}`}>
          <AppText variant="label" tone="muted" accessibilityRole="header">
            {blockTitle(block, b)}
          </AppText>
          <View style={{ marginTop: spacing.xs }}>
            {block.exercises.map((e, i) => (
              <View key={`${e.name}-${i}`}>
                {i > 0 ? <Divider /> : null}
                <ListRow
                  title={e.name}
                  subtitle={videoNote(e)}
                  onPress={
                    e.video
                      ? () => navigation.navigate('ShedItVideo', { week, day, block: b, index: i })
                      : undefined
                  }
                  right={
                    e.video ? <Icon name="play" color={colors.accentText} size={18} /> : <View />
                  }
                  testID={`shedit-exercise-${b + 1}-${i + 1}`}
                />
              </View>
            ))}
          </View>
        </Card>
      ))}
    </Screen>
  );
}
