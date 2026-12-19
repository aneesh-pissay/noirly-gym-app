import React, { useCallback, useEffect, useLayoutEffect } from 'react';
import { View } from 'react-native';
import { FlashList } from '@shopify/flash-list';
import { useNavigation } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import { useTheme } from '@/theme/ThemeProvider';
import { useCatalog } from '@/state/catalog';
import type { ExerciseRow } from '@/db/schema';
import { ExerciseFilters, useExerciseFilter } from '@/components/ExerciseFilters';
import { ExerciseListItem } from '@/components/ExerciseListItem';
import { EmptyState, IconButton } from '@/components/ui';

export function LibraryScreen() {
  const { t } = useTranslation();
  const navigation = useNavigation();
  const { colors } = useTheme();
  const { exercises, loaded, refresh } = useCatalog();
  const { state, setState, results, equipmentOptions } = useExerciseFilter(exercises);

  useEffect(() => {
    if (!loaded) {
      refresh();
    }
  }, [loaded, refresh]);

  useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <IconButton
          icon="plus"
          label={t('library.addCustom')}
          onPress={() => navigation.navigate('CustomExercise')}
          testID="add-custom-exercise"
        />
      ),
    });
  }, [navigation, t]);

  const onPress = useCallback(
    (e: ExerciseRow) => navigation.navigate('ExerciseDetail', { exerciseId: e.id }),
    [navigation],
  );

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <FlashList
        data={results}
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
        renderItem={({ item }) => <ExerciseListItem exercise={item} onPress={onPress} />}
        ListEmptyComponent={
          loaded ? (
            <EmptyState title={t('library.emptyTitle')} body={t('library.emptyBody')} />
          ) : null
        }
      />
    </View>
  );
}
