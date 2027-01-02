import React, { useRef } from 'react';
import { Animated, Pressable, type PressableProps, type ViewStyle } from 'react-native';
import { useReduceMotion } from '@/hooks/useReduceMotion';
import { useTheme } from '@/theme/theme';

type Props = Omit<PressableProps, 'style' | 'children'> & {
  children: React.ReactNode;
  style?: ViewStyle | ViewStyle[];
  /** Rows get a ripple instead of a scale, so their edges do not move. */
  row?: boolean;
};

/** Every tappable thing in the app: a small spring scale, or a ripple for rows. */
export function Press({ children, style, row, ...rest }: Props) {
  const { colors } = useTheme();
  const reduceMotion = useReduceMotion();
  const scale = useRef(new Animated.Value(1)).current;
  const to = (toValue: number) =>
    Animated.spring(scale, { toValue, speed: 40, bounciness: 0, useNativeDriver: true }).start();
  const still = row || reduceMotion;

  return (
    <Pressable
      accessibilityRole="button"
      android_ripple={row ? { color: colors.raised } : undefined}
      onPressIn={still ? undefined : () => to(0.97)}
      onPressOut={still ? undefined : () => to(1)}
      {...rest}
    >
      {({ pressed }) => (
        <Animated.View
          style={[style, { transform: [{ scale }] }, still && !row && pressed && { opacity: 0.8 }]}
        >
          {children}
        </Animated.View>
      )}
    </Pressable>
  );
}
