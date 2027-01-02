import React, { useCallback, useEffect, useState } from 'react';
import { ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { exerciseById } from '@/data/exercises';
import { GET_READY_SEC, WARM_UP_SEC, warmUpStage } from '@/data/warmup';
import { useSecondsLeft } from '@/hooks/useSecondsLeft';
import { haptics } from '@/services/haptics';
import { useTheme } from '@/theme/theme';
import { GUTTER } from '@/theme/tokens';
import { Button } from './Button';
import { Countdown } from './Countdown';
import { Stage } from './ExercisePicture';
import { Footer } from './Footer';
import { PlayerTop } from './PlayerTop';
import { Text } from './Text';

type Props = { moves: string[]; onDone: () => void; onClose: () => void };

const endFrom = () => Date.now() + (GET_READY_SEC + WARM_UP_SEC) * 1000;

/** Goes through the moves on a timer, so nobody has to touch the phone between them. */
export function WarmUp({ moves, onDone, onClose }: Props) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const [index, setIndex] = useState(0);
  const [endsAt, setEndsAt] = useState(endFrom);

  const next = useCallback(() => {
    if (index + 1 < moves.length) {
      setIndex(index + 1);
      setEndsAt(endFrom());
    } else {
      onDone();
    }
  }, [index, moves.length, onDone]);
  const over = useCallback(() => {
    haptics.timerDone();
    next();
  }, [next]);
  const left = useSecondsLeft(endsAt, over);

  const move = exerciseById(moves[index]);
  const stage = warmUpStage(left, move);
  useEffect(() => {
    if (stage.name !== 'ready') {
      haptics.tick();
    }
  }, [stage.name]);
  const total = {
    ready: GET_READY_SEC,
    move: WARM_UP_SEC,
    first: WARM_UP_SEC / 2,
    second: WARM_UP_SEC / 2,
  }[stage.name];
  const words = {
    ready: 'Get ready',
    move: 'Keep moving',
    first: 'First side',
    second: 'Now the other side',
  }[stage.name];

  return (
    <View style={[styles.screen, { backgroundColor: colors.surface, paddingTop: insets.top }]}>
      <PlayerTop
        place={`Warm-up ${index + 1} of ${moves.length}`}
        count={moves.length}
        at={index}
        onClose={onClose}
      />
      <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
        <Stage exercise={move} height={Math.min(width, height * 0.32)} />
        <View style={styles.text}>
          <Text variant="display" style={styles.center} accessibilityRole="header">
            {move.name}
          </Text>
          <Countdown left={stage.seconds} total={total} label="seconds left" />
          <Text variant="title" style={styles.center} accessibilityLiveRegion="polite">
            {words}
          </Text>
          <Text tone="muted" style={[styles.center, styles.cue]}>
            {move.cue}
          </Text>
        </View>
      </ScrollView>
      <Footer>
        <Button
          icon={index + 1 < moves.length ? 'skip' : 'play'}
          label={index + 1 < moves.length ? 'Next move' : 'Start first set'}
          testID="next-move"
          onPress={next}
        />
        <Button quiet label="Skip warm-up" testID="skip-warm-up" onPress={onDone} />
      </Footer>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { paddingBottom: 16 },
  text: { alignItems: 'center', paddingHorizontal: GUTTER, paddingTop: 16, gap: 4 },
  center: { textAlign: 'center' },
  cue: { marginTop: 8 },
});
