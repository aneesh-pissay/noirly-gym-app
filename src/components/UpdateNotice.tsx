import React, { useEffect } from 'react';
import { AppState, StyleSheet, View } from 'react-native';
import { useUpdates } from '@/services/updates';
import { useTheme } from '@/theme/theme';
import { GUTTER, RADIUS } from '@/theme/tokens';
import { Button } from './Button';
import { Text } from './Text';

/** Shown at the top of Today and Settings while a newer build is waiting on GitHub. */
export function UpdateNotice() {
  const { update, step, progress, check, start } = useUpdates();
  const { colors } = useTheme();

  useEffect(() => {
    check();
    const sub = AppState.addEventListener('change', state => {
      if (state === 'active') {
        check();
      }
    });
    return () => sub.remove();
  }, [check]);

  if (!update) {
    return null;
  }
  const downloading = step === 'downloading';
  const percent = `${Math.floor(progress * 100)}%` as const;
  const detail = {
    available: `Build ${update.build}, ${update.megabytes} MB`,
    downloading: `Downloading ${update.megabytes} MB`,
    ready: 'Downloaded and ready to install',
    failed: 'It did not work. Check your connection.',
  }[step];
  const label = {
    available: 'Update',
    downloading: percent,
    ready: 'Install',
    failed: 'Try again',
  }[step];

  return (
    <View style={[styles.notice, { borderColor: colors.line }]}>
      <View style={styles.words} accessibilityLiveRegion="polite">
        <Text variant="strong">Update available</Text>
        <Text variant="caption" tone="muted">
          {detail}
        </Text>
      </View>
      {/* It stays where it is while it downloads, so nothing on the screen moves. */}
      <Button inRow label={label} disabled={downloading} onPress={start} testID="update" />
      {downloading ? (
        <View
          accessibilityRole="progressbar"
          style={[styles.bar, { width: percent, backgroundColor: colors.text }]}
        />
      ) : null}
    </View>
  );
}

/** In Settings: which build this is, and a check by hand. */
export function BuildLine() {
  const { build, update, checking, check } = useUpdates();
  if (build === null) {
    return null;
  }
  const state = {
    idle: 'Installed',
    busy: 'Looking for a newer one',
    current: update ? 'Installed' : 'Up to date',
    failed: 'Could not check. Are you online?',
  }[checking];
  return (
    <View style={styles.build}>
      <View style={styles.words} accessibilityLiveRegion="polite">
        <Text>Build {build}</Text>
        <Text variant="caption" tone="muted">
          {state}
        </Text>
      </View>
      <Button
        inRow
        quiet
        label="Check"
        disabled={checking === 'busy'}
        onPress={() => check(true)}
        testID="check-updates"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  notice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    minHeight: 76,
    marginHorizontal: GUTTER,
    marginBottom: 16,
    paddingLeft: 16,
    paddingRight: 12,
    paddingVertical: 12,
    borderWidth: 1,
    borderRadius: RADIUS,
    overflow: 'hidden',
  },
  words: { flex: 1, gap: 2 },
  bar: { position: 'absolute', left: 0, bottom: 0, height: 3 },
  build: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    minHeight: 68,
    // Its button lines up with the one in the notice above it.
    paddingLeft: GUTTER,
    paddingRight: GUTTER + 13,
  },
});
