import React, { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useTheme } from '@/theme/ThemeProvider';
import { useSettings } from '@/storage/settings';
import { matchesFilter, type LibraryFilter } from '@/domain/myGym';
import type { MuscleRegion } from '@/domain/muscles';
import type { ExerciseRow } from '@/db/schema';
import { BodyMap } from './bodymap/BodyMap';
import { AppText, Chip, IconButton, TextField } from './ui';

export type FilterState = {
  query: string;
  regions: MuscleRegion[];
  equipment: string[];
  myGymOn: boolean;
};

export function useExerciseFilter(exercises: ExerciseRow[]) {
  const myGym = useSettings(s => s.myGym);
  const [state, setState] = useState<FilterState>({
    query: '',
    regions: [],
    equipment: [],
    myGymOn: myGym.enabled,
  });
  const filter: LibraryFilter = useMemo(
    () => ({
      query: state.query,
      regions: state.regions,
      equipment: state.equipment,
      myGym: { ...myGym, enabled: state.myGymOn },
    }),
    [state, myGym],
  );
  const results = useMemo(
    () => exercises.filter(e => matchesFilter(e, filter)),
    [exercises, filter],
  );
  const equipmentOptions = useMemo(
    () => [...new Set(exercises.flatMap(e => e.equipment))].sort(),
    [exercises],
  );
  return { state, setState, results, equipmentOptions };
}

type Props = {
  state: FilterState;
  setState: React.Dispatch<React.SetStateAction<FilterState>>;
  equipmentOptions: string[];
  resultCount: number;
};

export function ExerciseFilters({ state, setState, equipmentOptions, resultCount }: Props) {
  const { t } = useTranslation();
  const { colors, spacing } = useTheme();
  const [showMap, setShowMap] = useState(false);

  const toggleRegion = (r: MuscleRegion) =>
    setState(s => ({
      ...s,
      regions: s.regions.includes(r) ? s.regions.filter(x => x !== r) : [...s.regions, r],
    }));
  const toggleEquipment = (eq: string) =>
    setState(s => ({
      ...s,
      equipment: s.equipment.includes(eq)
        ? s.equipment.filter(x => x !== eq)
        : [...s.equipment, eq],
    }));

  return (
    <View style={{ gap: spacing.sm, paddingHorizontal: spacing.lg, paddingTop: spacing.sm }}>
      <View style={styles.searchRow}>
        <View style={{ flex: 1 }}>
          <TextField
            testID="exercise-search"
            placeholder={t('library.search')}
            value={state.query}
            onChangeText={q => setState(s => ({ ...s, query: q }))}
            returnKeyType="search"
            autoCorrect={false}
          />
        </View>
        <IconButton
          icon="search"
          label={showMap ? t('library.hideBodyMap') : t('library.showBodyMap')}
          onPress={() => setShowMap(v => !v)}
          color={showMap || state.regions.length ? colors.accentText : colors.text}
          testID="toggle-body-map"
        />
      </View>
      {showMap ? (
        <View style={{ gap: spacing.sm }}>
          <BodyMap
            selected={state.regions}
            onToggle={toggleRegion}
            height={260}
            testID="filter-bodymap"
          />
          {state.regions.length ? (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.chips}
            >
              {state.regions.map(r => (
                <Chip
                  key={r}
                  label={`${t(`muscles.${r}`)} ✕`}
                  selected
                  onPress={() => toggleRegion(r)}
                />
              ))}
              <Chip
                label={t('common.clear')}
                onPress={() => setState(s => ({ ...s, regions: [] }))}
              />
            </ScrollView>
          ) : (
            <AppText variant="caption" tone="faint" center>
              {t('library.tapMuscles')}
            </AppText>
          )}
        </View>
      ) : null}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chips}
      >
        <Chip
          testID="chip-my-gym"
          label={t('library.myGym')}
          selected={state.myGymOn}
          onPress={() => setState(s => ({ ...s, myGymOn: !s.myGymOn }))}
        />
        {equipmentOptions.map(eq => (
          <Chip
            key={eq}
            label={t(`equipment.${eq}`, { defaultValue: eq })}
            selected={state.equipment.includes(eq)}
            onPress={() => toggleEquipment(eq)}
          />
        ))}
      </ScrollView>
      <AppText variant="caption" tone="faint" accessibilityLiveRegion="polite">
        {t('library.count', { count: resultCount })}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  searchRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  chips: { gap: 8, paddingRight: 16 },
});
