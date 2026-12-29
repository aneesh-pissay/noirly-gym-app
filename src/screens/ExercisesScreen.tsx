import React from 'react';
import { SectionList, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Hairline, Row } from '@/components/Row';
import { Text } from '@/components/Text';
import { AREAS, EXERCISES } from '@/data/exercises';
import { levelInfo } from '@/data/workouts';
import type { ScreenProps } from '@/navigation/types';
import { useTheme } from '@/theme/theme';
import { GUTTER } from '@/theme/tokens';

const SECTIONS = AREAS.map(area => ({
  title: area,
  data: EXERCISES.filter(e => e.area === area),
}));

export function ExercisesScreen({ navigation }: ScreenProps<'Exercises'>) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <SectionList
      sections={SECTIONS}
      keyExtractor={e => e.id}
      contentContainerStyle={{ paddingBottom: insets.bottom + 24 }}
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
  );
}

const styles = StyleSheet.create({
  header: { paddingHorizontal: GUTTER, paddingTop: 20, paddingBottom: 8 },
});
