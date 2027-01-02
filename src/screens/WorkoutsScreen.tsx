import React, { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Group } from '@/components/Card';
import { Chips } from '@/components/Chips';
import { Row } from '@/components/Row';
import { Segments } from '@/components/Segments';
import { Text } from '@/components/Text';
import { exerciseById, type Level } from '@/data/exercises';
import { coverFor, lengthOf, LEVELS, TYPES, workoutsFor, type WorkoutType } from '@/data/workouts';
import type { TabProps } from '@/navigation/types';
import { usePlan } from '@/storage/plan';
import { GAP, GUTTER } from '@/theme/tokens';

/** Every workout, by level and type. Looking at another level here does not change yours. */
export function WorkoutsScreen({ navigation }: TabProps<'Workouts'>) {
  const mine = usePlan(s => s.level) ?? 'beginner';
  const [looking, setLooking] = useState<Level | null>(null);
  const [type, setType] = useState<WorkoutType | null>(null);
  const level = looking ?? mine;
  return (
    <View style={styles.screen}>
      <View style={styles.filters}>
        <View style={styles.levels}>
          <Segments options={LEVELS} value={level} onChange={setLooking} />
        </View>
        <Chips options={TYPES} value={type} onChange={setType} />
      </View>
      <ScrollView key={`${level} ${type}`} contentContainerStyle={styles.content}>
        {TYPES.filter(t => type === null || t.id === type).map(t => (
          <View key={t.id}>
            <Text variant="title" accessibilityRole="header" style={styles.header}>
              {t.name}
            </Text>
            <Group pictures>
              {workoutsFor(level, t.id).map(w => (
                <Row
                  key={w.id}
                  picture={exerciseById(coverFor(w))}
                  title={w.name}
                  detail={lengthOf(w)}
                  onPress={() => navigation.navigate('Workout', { id: w.id })}
                />
              ))}
            </Group>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  filters: { paddingTop: 4, paddingBottom: 8, gap: GAP },
  levels: { paddingHorizontal: GUTTER },
  content: { paddingBottom: 24 },
  header: { paddingHorizontal: GUTTER, paddingTop: 16, paddingBottom: 8 },
});
