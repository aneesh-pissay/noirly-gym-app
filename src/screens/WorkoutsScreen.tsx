import React, { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Chips } from '@/components/Chips';
import { Hairline, Row } from '@/components/Row';
import { Segments } from '@/components/Segments';
import { Text } from '@/components/Text';
import { exerciseById, type Level } from '@/data/exercises';
import { coverFor, lengthOf, LEVELS, TYPES, workoutsFor, type WorkoutType } from '@/data/workouts';
import type { TabProps } from '@/navigation/types';
import { usePlan } from '@/storage/plan';
import { GUTTER } from '@/theme/tokens';

/** Every workout, by level and type. Looking at another level here does not change yours. */
export function WorkoutsScreen({ navigation }: TabProps<'Workouts'>) {
  const mine = usePlan(s => s.level) ?? 'beginner';
  const [looking, setLooking] = useState<Level | null>(null);
  const [type, setType] = useState<WorkoutType | null>(null);
  const level = looking ?? mine;
  return (
    <View style={styles.screen}>
      <View style={styles.filters}>
        <Segments options={LEVELS} value={level} onChange={setLooking} />
        <Chips options={TYPES} value={type} onChange={setType} />
      </View>
      <ScrollView key={`${level} ${type}`} contentContainerStyle={styles.content}>
        {TYPES.filter(t => type === null || t.id === type).map(t => (
          <View key={t.id}>
            <Text variant="title" accessibilityRole="header" style={styles.header}>
              {t.name}
            </Text>
            {workoutsFor(level, t.id).map((w, i) => (
              <React.Fragment key={w.id}>
                {i > 0 ? <Hairline /> : null}
                <Row
                  picture={exerciseById(coverFor(w))}
                  title={w.name}
                  detail={lengthOf(w)}
                  onPress={() => navigation.navigate('Workout', { id: w.id })}
                />
              </React.Fragment>
            ))}
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  filters: { paddingTop: 4, paddingBottom: 8, gap: 12 },
  content: { paddingBottom: 24 },
  header: { paddingHorizontal: GUTTER, paddingTop: 16, paddingBottom: 8 },
});
