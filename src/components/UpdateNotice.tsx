import React, { useEffect } from 'react';
import { AppState, StyleSheet, View } from 'react-native';
import { useUpdates } from '@/services/updates';
import { GUTTER, TOUCH } from '@/theme/tokens';
import { Button } from './Button';
import { Press } from './Press';
import { Text } from './Text';

/** Shown at the top of Home while a newer build is waiting on GitHub. */
export function UpdateNotice() {
  const { update, step, progress, check, start } = useUpdates();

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
  const detail = {
    available: `Build ${update.build}, ${update.megabytes} MB`,
    downloading: `Downloading, ${Math.floor(progress * 100)}%`,
    ready: 'Downloaded. Android asks you to confirm.',
    failed: 'That did not work. Check your connection and try again.',
  }[step];
  const label = { available: 'Update', downloading: '', ready: 'Install', failed: 'Try again' }[
    step
  ];

  return (
    <View style={styles.notice}>
      <View style={styles.row}>
        <View
          style={styles.words}
          accessibilityLiveRegion={step === 'downloading' ? 'none' : 'polite'}
        >
          <Text variant="strong">Update available</Text>
          <Text variant="caption" tone="muted">
            {detail}
          </Text>
        </View>
        {label ? <Button quiet label={label} onPress={start} testID="update" /> : null}
      </View>
    </View>
  );
}

/** The last line of Home: which build this is, and a check by hand. */
export function BuildLine() {
  const { build, update, checking, check } = useUpdates();
  if (build === null) {
    return null;
  }
  const state = {
    idle: 'Check for updates',
    busy: 'Checking for updates',
    current: update ? `Build ${update.build} is available` : 'Up to date',
    failed: 'Could not check. Tap to try again',
  }[checking];
  return (
    <Press onPress={() => check(true)} style={styles.build} testID="check-updates">
      <Text variant="caption" tone="muted">
        Build {build}. {state}.
      </Text>
    </Press>
  );
}

const styles = StyleSheet.create({
  notice: { marginBottom: 12 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    paddingHorizontal: GUTTER,
    paddingBottom: 12,
  },
  words: { flex: 1 },
  build: {
    minHeight: TOUCH,
    justifyContent: 'center',
    paddingHorizontal: GUTTER,
    marginTop: 16,
  },
});
