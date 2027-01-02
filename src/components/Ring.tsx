import React, { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { useReduceMotion } from '@/hooks/useReduceMotion';
import { useTheme } from '@/theme/theme';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

type Props = {
  /** 0 to 1. */
  value: number;
  size: number;
  stroke?: number;
  /** A countdown moves evenly; anything else eases into place. */
  countdown?: boolean;
  /** Changes once a second near the end: each change makes it beat once. */
  beat?: number;
  children?: React.ReactNode;
};

const FILL_MS = 600;
/** How often a countdown gets a new value. */
const TICK_MS = 250;

/** Progress, drawn as a ring that fills clockwise from the top. */
export function Ring({ value, size, stroke = 8, countdown, beat, children }: Props) {
  const { colors } = useTheme();
  const still = useReduceMotion();
  const to = Math.min(1, Math.max(0, value));
  const shown = useRef(new Animated.Value(countdown ? to : 0)).current;
  const scale = useRef(new Animated.Value(1)).current;
  const r = (size - stroke) / 2;
  const around = 2 * Math.PI * r;

  useEffect(() => {
    if (still) {
      shown.setValue(to);
      return;
    }
    const move = Animated.timing(shown, {
      toValue: to,
      duration: countdown ? TICK_MS : FILL_MS,
      easing: countdown ? Easing.linear : Easing.out(Easing.cubic),
      useNativeDriver: false,
    });
    move.start();
    return () => move.stop();
  }, [shown, to, countdown, still]);

  useEffect(() => {
    if (beat === undefined || still) {
      return;
    }
    scale.setValue(1.06);
    const settle = Animated.timing(scale, { toValue: 1, duration: 400, useNativeDriver: true });
    settle.start();
    return () => settle.stop();
  }, [scale, beat, still]);

  return (
    <Animated.View style={{ width: size, height: size, transform: [{ scale }] }}>
      <Svg width={size} height={size} accessible={false}>
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={colors.raised}
          strokeWidth={stroke}
          fill="none"
        />
        <AnimatedCircle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={colors.progress}
          strokeWidth={stroke}
          strokeLinecap={to > 0 ? 'round' : 'butt'}
          strokeDasharray={`${around} ${around}`}
          strokeDashoffset={shown.interpolate({ inputRange: [0, 1], outputRange: [around, 0] })}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
          fill="none"
        />
      </Svg>
      <View style={styles.middle}>{children}</View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  middle: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
