import React, { useState } from 'react';
import { SectionList, StyleSheet, View } from 'react-native';
import { Chips } from '@/components/Chips';
import { Hairline, Row } from '@/components/Row';
import { Text } from '@/components/Text';
import { AREAS, EXERCISES, type Area } from '@/data/exercises';
import { levelInfo } from '@/data/workouts';
import type { TabProps } from '@/navigation/types';
import { useTheme } from '@/theme/theme';
import { GUTTER } from '@/theme/tokens';

const SECTIONS = AREAS.map(area => ({
  title: area,
  data: EXERCISES.filter(e => e.area === area),
}));
const OPTIONS = AREAS.map(area => ({ id: area, name: area }));

export function ExercisesScreen({ navigation }: TabProps<'Exercises'>) {
  const { colors } = useTheme();
  const [area, setArea] = useState<Area | null>(null);
  return (
    <View style={styles.screen}>
      <View style={styles.filters}>
        <Chips options={OPTIONS} value={area} onChange={setArea} />
      </View>
      <SectionList
        key={area}
        sections={area ? SECTIONS.filter(s => s.title === area) : SECTIONS}
        keyExtractor={e => e.id}
        contentContainerStyle={styles.content}
        ItemSeparatorComponent={Hairline}
        stickySectionHeadersEnabled
        renderSectionHeader={({ section }) => (
          <Text
            variant="title"
            accessibilityRole="header"
            style={[styles.header, { backgroundColor: colors.background }]}
          >
            {section.title}
          </Text>
        )}
        renderItem={({ item }) => (
          <Row
            picture={item}
            title={item.name}
            detail={item.area === 'Warm-up' ? 'Every level' : levelInfo(item.level).name}
            onPress={() => navigation.navigate('Exercise', { id: item.id })}
          />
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
