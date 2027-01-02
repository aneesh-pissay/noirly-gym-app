import React from 'react';
import { StyleSheet, View } from 'react-native';
import { clock } from '@/data/session';
import { Ring } from './Ring';
import { Text } from './Text';

const SIZE = 184;
const BEATS = 3;

/** Time left in large digits, in a ring that empties. The last three seconds beat. */
export function Countdown({ left, total, label }: { left: number; total: number; label: string }) {
  const seconds = Math.ceil(left);
  return (
    <View style={styles.ring}>
      <Ring
        countdown
        size={SIZE}
        stroke={10}
        value={left / total}
        beat={seconds > 0 && seconds <= BEATS ? seconds : undefined}
      >
        <Text
          variant="timer"
          style={styles.digits}
          allowFontScaling={false}
          accessibilityLabel={`${seconds} ${label}`}
        >
          {clock(left)}
        </Text>
      </Ring>
    </View>
  );
}

const styles = StyleSheet.create({
  ring: { marginVertical: 12 },
  digits: { fontVariant: ['tabular-nums'] },
});
