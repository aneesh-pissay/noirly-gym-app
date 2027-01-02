import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { GUTTER } from '@/theme/tokens';

/** Holds a screen's main action at the bottom, above the phone's own buttons. */
export function Footer({ children }: { children: React.ReactNode }) {
  const insets = useSafeAreaInsets();
  return <View style={[styles.footer, { paddingBottom: insets.bottom + 12 }]}>{children}</View>;
}

const styles = StyleSheet.create({
  footer: { paddingHorizontal: GUTTER, paddingTop: 12, gap: 8 },
});
