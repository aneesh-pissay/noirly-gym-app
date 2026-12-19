import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useTheme } from '@/theme/ThemeProvider';
import { useSettings } from '@/storage/settings';
import { matchesFilter, type LibraryFilter } from '@/domain/myGym';
import { MUSCLE_GROUPS, sortEquipment, type MuscleRegion } from '@/domain/muscles';
import type { ExerciseRow } from '@/db/schema';
import { BodyMap } from './bodymap/BodyMap';
import { AppText, BottomSheet, Button, Chip, Icon, TextField } from './ui';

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
    () => sortEquipment([...new Set(exercises.flatMap(e => e.equipment))]),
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

const groupSelected = (regions: MuscleRegion[], groupRegions: MuscleRegion[]) =>
  groupRegions.every(r => regions.includes(r));

type ActiveFilter = { key: string; label: string; remove: () => void };

/**
 * Search plus a Filters bottom sheet with multi-select muscle groups and equipment. Inside a group
 * any match counts (chest or back); between muscle and equipment both must match.
 */
export function ExerciseFilters({ state, setState, equipmentOptions, resultCount }: Props) {
  const { t } = useTranslation();
  const { colors, spacing, radius } = useTheme();
  const myGym = useSettings(s => s.myGym);
  const [open, setOpen] = useState(false);
  const [showMap, setShowMap] = useState(false);
  const myGymSet = myGym.equipment.length > 0 || myGym.hideFloor;

  const toggleGroup = (groupRegions: MuscleRegion[]) =>
    setState(s => ({
      ...s,
      regions: groupSelected(s.regions, groupRegions)
        ? s.regions.filter(r => !groupRegions.includes(r))
        : [...new Set([...s.regions, ...groupRegions])],
    }));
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
  const clearAll = () => setState(s => ({ ...s, regions: [], equipment: [], myGymOn: false }));

  const active: ActiveFilter[] = useMemo(() => {
    const list: ActiveFilter[] = [];
    const covered = new Set<MuscleRegion>();
    for (const g of MUSCLE_GROUPS) {
      if (groupSelected(state.regions, g.regions)) {
        g.regions.forEach(r => covered.add(r));
        list.push({
          key: `g-${g.id}`,
          label: t(`muscleGroups.${g.id}`),
          remove: () => toggleGroup(g.regions),
        });
      }
    }
    for (const r of state.regions) {
      if (!covered.has(r)) {
        list.push({ key: `r-${r}`, label: t(`muscles.${r}`), remove: () => toggleRegion(r) });
      }
    }
    for (const eq of state.equipment) {
      list.push({
        key: `e-${eq}`,
        label: t(`equipment.${eq}`, { defaultValue: eq }),
        remove: () => toggleEquipment(eq),
      });
    }
    if (state.myGymOn) {
      list.push({
        key: 'mygym',
        label: t('library.myGym'),
        remove: () => setState(s => ({ ...s, myGymOn: false })),
      });
    }
    return list;
    // toggle helpers only call setState, which is stable
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state, t]);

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
        <Pressable
          testID="toggle-filters"
          onPress={() => setOpen(true)}
          accessibilityRole="button"
          accessibilityLabel={
            active.length
              ? t('library.filtersCount', { count: active.length })
              : t('library.filters')
          }
          style={({ pressed }) => [
            styles.filterButton,
            {
              borderRadius: radius.md,
              borderColor: active.length ? colors.borderStrong : colors.border,
              backgroundColor: pressed ? colors.surfaceTrack : colors.surfaceRaised,
            },
          ]}
        >
          <Icon name="filter" size={20} color={colors.text} />
          {active.length ? (
            <View style={[styles.badge, { backgroundColor: colors.text }]}>
              <AppText variant="meta" style={{ color: colors.background, fontSize: 11 }}>
                {active.length}
              </AppText>
            </View>
          ) : null}
        </Pressable>
      </View>

      <BottomSheet
        visible={open}
        onClose={() => setOpen(false)}
        title={t('library.filters')}
        testID="filter-panel"
        footer={
          <>
            <Button
              kind="secondary"
              label={t('library.clearAll')}
              onPress={clearAll}
              disabled={!active.length}
              testID="clear-filters"
              style={{ flex: 1 }}
            />
            <Button
              label={t('library.showResults', { count: resultCount })}
              onPress={() => setOpen(false)}
              testID="show-results"
              style={{ flex: 2 }}
            />
          </>
        }
      >
        <View style={{ gap: spacing.lg }}>
          <View style={{ gap: spacing.sm }}>
            <View style={styles.sectionRow}>
              <AppText variant="label" tone="muted" accessibilityRole="header">
                {t('library.muscleSection')}
              </AppText>
              <Button
                kind="ghost"
                compact
                label={showMap ? t('library.hideBodyMap') : t('library.bodyMap')}
                onPress={() => setShowMap(v => !v)}
                testID="toggle-body-map"
              />
            </View>
            <View style={styles.wrap}>
              {MUSCLE_GROUPS.map(g => (
                <Chip
                  key={g.id}
                  testID={`filter-muscle-${g.id}`}
                  label={t(`muscleGroups.${g.id}`)}
                  selected={groupSelected(state.regions, g.regions)}
                  onPress={() => toggleGroup(g.regions)}
                />
              ))}
            </View>
            {showMap ? (
              <BodyMap
                selected={state.regions}
                onToggle={toggleRegion}
                height={260}
                testID="filter-bodymap"
              />
            ) : null}
          </View>

          <View style={{ gap: spacing.sm }}>
            <AppText variant="label" tone="muted" accessibilityRole="header">
              {t('library.equipmentSection')}
            </AppText>
            <View style={styles.wrap}>
              {myGymSet ? (
                <Chip
                  testID="chip-my-gym"
                  label={t('library.myGym')}
                  selected={state.myGymOn}
                  onPress={() => setState(s => ({ ...s, myGymOn: !s.myGymOn }))}
                />
              ) : null}
              {equipmentOptions.map(eq => (
                <Chip
                  key={eq}
                  testID={`filter-equipment-${eq}`}
                  label={t(`equipment.${eq}`, { defaultValue: eq })}
                  selected={state.equipment.includes(eq)}
                  onPress={() => toggleEquipment(eq)}
                />
              ))}
            </View>
          </View>
        </View>
      </BottomSheet>

      {active.length ? (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chips}
          keyboardShouldPersistTaps="handled"
        >
          {active.map(f => (
            <Pressable
              key={f.key}
              onPress={f.remove}
              accessibilityRole="button"
              accessibilityLabel={t('library.removeFilter', { name: f.label })}
              style={({ pressed }) => [
                styles.activeChip,
                {
                  borderRadius: radius.sm,
                  borderColor: colors.borderStrong,
                  backgroundColor: pressed ? colors.surfaceRaised : colors.surfaceTrack,
                },
              ]}
            >
              <AppText variant="caption">{f.label}</AppText>
              <Icon name="close" size={14} color={colors.textMuted} />
            </Pressable>
          ))}
          <Chip label={t('library.clearAll')} onPress={clearAll} />
        </ScrollView>
      ) : null}

      <AppText variant="meta" tone="faint" accessibilityLiveRegion="polite">
        {t('library.count', { count: resultCount })}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  searchRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  filterButton: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: StyleSheet.hairlineWidth,
  },
  badge: {
    position: 'absolute',
    top: 4,
    right: 4,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    paddingHorizontal: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chips: { gap: 8, paddingRight: 16 },
  activeChip: {
    minHeight: 36,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderWidth: 1,
  },
});
