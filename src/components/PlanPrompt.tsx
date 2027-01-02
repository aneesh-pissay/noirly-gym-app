import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { startAnswers } from '@/data/schedule';
import type { Routes } from '@/navigation/types';
import { usePlan } from '@/storage/plan';
import { GUTTER } from '@/theme/tokens';
import { Button } from './Button';
import { Card } from './Card';
import { Text } from './Text';

/** Shown wherever the plan would be, until there is one. */
export function PlanPrompt({ main }: { main?: boolean }) {
  const navigation = useNavigation<NativeStackNavigationProp<Routes>>();
  const level = usePlan(s => s.level) ?? 'beginner';
  return (
    <Card>
      <View style={styles.prompt}>
        <View style={styles.words}>
          <Text variant="title" accessibilityRole="header">
            Plan your week
          </Text>
          <Text tone="muted">Answer a few questions and get a workout for each training day.</Text>
        </View>
        <Button
          quiet={!main}
          icon="calendar"
          label="Make my plan"
          testID="make-plan"
          onPress={() => navigation.navigate('Question', { step: 0, answers: startAnswers(level) })}
        />
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  prompt: { padding: GUTTER, gap: 16 },
  words: { gap: 4 },
});
