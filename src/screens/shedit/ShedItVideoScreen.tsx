import React, { useLayoutEffect, useMemo } from 'react';
import { View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useTheme } from '@/theme/ThemeProvider';
import { AppText, Button, EmptyState, Eyebrow, Screen } from '@/components/ui';
import { YouTubePlayer } from '@/components/video/YouTubePlayer';
import type { RootScreenProps } from '@/navigation/types';
import { SHED_IT_CHANNEL, shedItDay, shedItPlaylist } from '@/data/shed-it';

export function ShedItVideoScreen({ route, navigation }: RootScreenProps<'ShedItVideo'>) {
  const { t } = useTranslation();
  const { spacing } = useTheme();
  const { week, day, block, index } = route.params;
  const data = shedItDay(week, day);
  const playlist = useMemo(() => (data ? shedItPlaylist(data) : []), [data]);
  const pos = playlist.findIndex(p => p.block === block && p.index === index);
  const item = playlist[pos];
  const video = item?.exercise.video;

  useLayoutEffect(() => {
    navigation.setOptions({ title: t('shedIt.weekDay', { week, day }) });
  }, [navigation, t, week, day]);

  if (!data || !item || !video) {
    return (
      <Screen>
        <EmptyState title={t('shedIt.noVideo')} />
      </Screen>
    );
  }

  const { exercise } = item;
  const go = (to: number) => {
    const next = playlist[to];
    navigation.setParams({ block: next.block, index: next.index });
  };

  return (
    <Screen>
      <YouTubePlayer videoId={video.youtubeId} testID="shedit-player" />
      <View style={{ gap: spacing.xs }}>
        <Eyebrow>
          {t('shedIt.position', { n: pos + 1, total: playlist.length, block: block + 1 })}
        </Eyebrow>
        <AppText variant="title">{exercise.name}</AppText>
        <AppText variant="caption" tone="muted">
          {video.exact
            ? t('shedIt.fromChannel', { channel: SHED_IT_CHANNEL })
            : t('shedIt.closestNote', { channel: SHED_IT_CHANNEL })}
        </AppText>
      </View>
      <View style={{ flexDirection: 'row', gap: spacing.sm }}>
        <Button
          kind="secondary"
          label={t('shedIt.previous')}
          onPress={() => go(pos - 1)}
          disabled={pos === 0}
          style={{ flex: 1 }}
          testID="shedit-prev"
        />
        <Button
          label={t('shedIt.next')}
          onPress={() => go(pos + 1)}
          disabled={pos === playlist.length - 1}
          style={{ flex: 1 }}
          testID="shedit-next"
        />
      </View>
    </Screen>
  );
}
