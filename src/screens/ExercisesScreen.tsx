import React, { useState } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import { Group } from '@/components/Card';
import { Chips } from '@/components/Chips';
import { Row } from '@/components/Row';
import { Text } from '@/components/Text';
import { AREAS, EXERCISES, type Area } from '@/data/exercises';
import { levelInfo } from '@/data/workouts';
import type { TabProps } from '@/navigation/types';
import { GUTTER } from '@/theme/tokens';

const SECTIONS = AREAS.map(area => ({
  area,
  exercises: EXERCISES.filter(e => e.area === area),
}));
const OPTIONS = AREAS.map(area => ({ id: area, name: area }));

export function ExercisesScreen({ navigation }: TabProps<'Exercises'>) {
  const [only, setOnly] = useState<Area | null>(null);
  return (
    <View style={styles.screen}>
      <View style={styles.filters}>
        <Chips options={OPTIONS} value={only} onChange={setOnly} />
      </View>
      <FlatList
        key={only}
        data={only ? SECTIONS.filter(s => s.area === only) : SECTIONS}
        keyExtractor={s => s.area}
        // One item is a whole card, so a few of them already fill several screens.
        initialNumToRender={1}
        maxToRenderPerBatch={1}
        windowSize={5}
        contentContainerStyle={styles.content}
        renderItem={({ item: { area, exercises } }) => (
          <View>
            <Text variant="title" accessibilityRole="header" style={styles.header}>
              {area}
            </Text>
            <Group pictures>
              {exercises.map(e => (
                <Row
                  key={e.id}
                  picture={e}
                  title={e.name}
                  detail={area === 'Warm-up' ? 'Every level' : levelInfo(e.level).name}
                  onPress={() => navigation.navigate('Exercise', { id: e.id })}
                />
              ))}
            </Group>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  filters: { paddingTop: 4, paddingBottom: 8 },
  content: { paddingBottom: 24 },
  header: { paddingHorizontal: GUTTER, paddingTop: 16, paddingBottom: 8 },
});
