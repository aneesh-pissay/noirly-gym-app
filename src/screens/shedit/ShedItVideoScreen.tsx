import React, { useLayoutEffect, useMemo } from 'react';
import { StatusBar, StyleSheet, useWindowDimensions, View } from 'react-native';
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
  // Auto-rotate: turning the phone sideways shows the player full screen.
  const window = useWindowDimensions();
  const landscape = window.width > window.height;

  useLayoutEffect(() => {
    navigation.setOptions({ title: t('shedIt.weekDay', { week, day }), headerShown: !landscape });
  }, [navigation, t, week, day, landscape]);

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

  const hidden = landscape ? styles.hidden : null;
  const note =
    video.source === 'cult'
      ? t('shedIt.fromChannel', { channel: SHED_IT_CHANNEL })
      : t('shedIt.otherNote');

  // One tree for both orientations, so rotating never reloads the player.
  return (
    <Screen scrollEnabled={!landscape} contentStyle={landscape ? styles.fullscreen : undefined}>
      <StatusBar hidden={landscape} />
      <View style={landscape ? { height: window.height } : null}>
        <YouTubePlayer videoId={video.youtubeId} fullscreen={landscape} testID="shedit-player" />
      </View>
      <View style={[{ gap: spacing.xs }, hidden]}>
        <Eyebrow>
          {t('shedIt.position', { n: pos + 1, total: playlist.length, block: block + 1 })}
        </Eyebrow>
        <AppText variant="title">{exercise.name}</AppText>
        <AppText variant="caption" tone="muted">
          {note}
        </AppText>
      </View>
      <View style={[{ flexDirection: 'row', gap: spacing.sm }, hidden]}>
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

const styles = StyleSheet.create({
  hidden: { display: 'none' },
  fullscreen: { padding: 0, gap: 0, paddingBottom: 0, flexGrow: 1 },
});
