import React, { useCallback, useEffect, useState } from 'react';
import { View } from 'react-native';
import { FlashList } from '@shopify/flash-list';
import { useTranslation } from 'react-i18next';
import { useTheme } from '@/theme/ThemeProvider';
import { useCatalog } from '@/state/catalog';
import { usePicker } from '@/state/picker';
import { useSettings } from '@/storage/settings';
import { addExerciseToSession } from '@/db/repos/sessions';
import type { ExerciseRow } from '@/db/schema';
import type { RootScreenProps } from '@/navigation/types';
import { ExerciseFilters, useExerciseFilter } from '@/components/ExerciseFilters';
import { ExerciseListItem } from '@/components/ExerciseListItem';
import { Button } from '@/components/ui';

export function ExercisePickerScreen({ navigation, route }: RootScreenProps<'ExercisePicker'>) {
  const { t } = useTranslation();
  const { colors, spacing } = useTheme();
  const { exercises, loaded, refresh } = useCatalog();
  const restDefault = useSettings(s => s.restDefaultSec);
  const setsDefault = useSettings(s => s.defaultSets);
  const repsDefault = useSettings(s => s.defaultReps);
  const { state, setState, results, equipmentOptions } = useExerciseFilter(exercises);
  const [selected, setSelected] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!loaded) {
      refresh();
    }
  }, [loaded, refresh]);

  const toggle = useCallback(
    (e: ExerciseRow) =>
      setSelected(s => (s.includes(e.id) ? s.filter(x => x !== e.id) : [...s, e.id])),
    [],
  );

  const confirm = async () => {
    setBusy(true);
    try {
      if (route.params.mode === 'session') {
        for (const id of selected) {
          await addExerciseToSession(route.params.sessionId, id, {
            restSec: restDefault,
            sets: setsDefault,
            reps: repsDefault,
          });
        }
      } else {
        usePicker.getState().setResult(selected);
      }
      navigation.goBack();
    } finally {
      setBusy(false);
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <FlashList
        data={results}
        extraData={selected}
        keyExtractor={e => e.id}
        keyboardShouldPersistTaps="handled"
        ListHeaderComponent={
          <ExerciseFilters
            state={state}
            setState={setState}
            equipmentOptions={equipmentOptions}
            resultCount={results.length}
          />
        }
        renderItem={({ item }) => (
          <ExerciseListItem
            exercise={item}
            onPress={toggle}
            selectable
            selected={selected.includes(item.id)}
          />
        )}
      />
      <View style={{ padding: spacing.lg, borderTopWidth: 1, borderTopColor: colors.border }}>
        <Button
          testID="picker-confirm"
          label={t('picker.add', { count: selected.length })}
          icon="plus"
          disabled={selected.length === 0}
          loading={busy}
          onPress={confirm}
        />
      </View>
    </View>
  );
}
