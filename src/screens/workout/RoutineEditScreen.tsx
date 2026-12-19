import React, { useCallback, useEffect, useState } from 'react';
import { Alert, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import { useTheme } from '@/theme/ThemeProvider';
import { useSettings } from '@/storage/settings';
import { usePicker } from '@/state/picker';
import { useCatalog } from '@/state/catalog';
import {
  createRoutine,
  getRoutine,
  updateRoutine,
  type RoutineItemInput,
} from '@/db/repos/routines';
import type { RootScreenProps } from '@/navigation/types';
import {
  AppText,
  Button,
  Card,
  Chip,
  IconButton,
  Screen,
  SectionHeader,
  Stepper,
  TextField,
} from '@/components/ui';

type Item = RoutineItemInput & { key: string };
type Shared = Pick<RoutineItemInput, 'targetSets' | 'reps' | 'restSec'>;

/** True when every item has the same sets, reps and rest. */
const allSame = (items: Item[]) =>
  items.length > 1 &&
  items.every(
    i =>
      i.targetSets === items[0].targetSets &&
      i.reps === items[0].reps &&
      i.restSec === items[0].restSec,
  );

let keyCounter = 0;
const nextKey = () => `k${++keyCounter}`;

export function RoutineEditScreen({ navigation, route }: RootScreenProps<'RoutineEdit'>) {
  const routineId = route.params?.routineId;
  const { t } = useTranslation();
  const { spacing } = useTheme();
  const restDefault = useSettings(s => s.restDefaultSec);
  const setsDefault = useSettings(s => s.defaultSets);
  const repsDefault = useSettings(s => s.defaultReps);
  const byId = useCatalog(s => s.byId);
  const refreshCatalog = useCatalog(s => s.refresh);
  const [name, setName] = useState('');
  const [notes, setNotes] = useState('');
  const [items, setItems] = useState<Item[]>([]);
  const [same, setSame] = useState(false);
  const [shared, setSharedState] = useState<Shared>({
    targetSets: setsDefault,
    reps: repsDefault,
    restSec: restDefault,
  });
  const [nameError, setNameError] = useState<string | undefined>();
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    navigation.setOptions({ title: routineId ? t('routine.editTitle') : t('routine.newTitle') });
    refreshCatalog();
    if (routineId) {
      getRoutine(routineId).then(r => {
        if (r) {
          setName(r.name);
          setNotes(r.notes ?? '');
          const loaded = r.items.map(i => ({ ...i, key: nextKey() }));
          setItems(loaded);
          if (allSame(loaded)) {
            setSame(true);
            const { targetSets, reps, restSec } = loaded[0];
            setSharedState({ targetSets, reps, restSec });
          }
        }
      });
    }
  }, [routineId, navigation, t, refreshCatalog]);

  // Exercises chosen in the picker come back through the picker store. They start with the
  // shared values when "same for every exercise" is on, otherwise with the defaults in Settings.
  useFocusEffect(
    useCallback(() => {
      const picked = usePicker.getState().take();
      if (picked?.length) {
        const start: Shared = same
          ? shared
          : { targetSets: setsDefault, reps: repsDefault, restSec: restDefault };
        setItems(prev => [
          ...prev,
          ...picked.map(exerciseId => ({
            key: nextKey(),
            exerciseId,
            ...start,
            supersetGroup: null,
          })),
        ]);
      }
    }, [same, shared, setsDefault, repsDefault, restDefault]),
  );

  /** Changes the shared values and applies them to every exercise. */
  const setShared = (p: Partial<Shared>) => {
    const next = { ...shared, ...p };
    setSharedState(next);
    setItems(prev => prev.map(i => ({ ...i, ...next })));
  };

  const toggleSame = () => {
    if (same) {
      setSame(false);
      return;
    }
    const first = items[0];
    setSame(true);
    setShared(
      first ? { targetSets: first.targetSets, reps: first.reps, restSec: first.restSec } : shared,
    );
  };

  const stepperRow = {
    flexDirection: 'row' as const,
    flexWrap: 'wrap' as const,
    gap: spacing.md,
    justifyContent: 'space-between' as const,
  };

  const patch = (key: string, p: Partial<Item>) =>
    setItems(prev => prev.map(i => (i.key === key ? { ...i, ...p } : i)));

  const move = (index: number, delta: number) =>
    setItems(prev => {
      const next = [...prev];
      const target = index + delta;
      if (target < 0 || target >= next.length) {
        return prev;
      }
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });

  /** Links an item with the one after it into a superset, or unlinks it. */
  const toggleSuperset = (index: number) =>
    setItems(prev => {
      const next = prev.map(i => ({ ...i }));
      const a = next[index];
      const b = next[index + 1];
      if (!b) {
        return prev;
      }
      if (a.supersetGroup && a.supersetGroup === b.supersetGroup) {
        // Unlink: b and everything after it in the group leave.
        const g = a.supersetGroup;
        for (let i = index + 1; i < next.length && next[i].supersetGroup === g; i++) {
          next[i].supersetGroup = null;
        }
        if (index === 0 || next[index - 1].supersetGroup !== g) {
          a.supersetGroup = null;
        }
      } else {
        const g = a.supersetGroup ?? b.supersetGroup ?? `s${Date.now().toString(36)}`;
        a.supersetGroup = g;
        b.supersetGroup = g;
      }
      return next;
    });

  const save = async () => {
    if (!name.trim()) {
      setNameError(t('routine.errors.name'));
      return;
    }
    setSaving(true);
    try {
      const input = {
        name: name.trim(),
        notes: notes.trim() || null,
        items: items.map(({ key: _key, ...rest }) => (same ? { ...rest, ...shared } : rest)),
      };
      if (routineId) {
        await updateRoutine(routineId, input);
      } else {
        await createRoutine(input);
      }
      navigation.goBack();
    } catch {
      Alert.alert(t('common.errorTitle'), t('common.errorBody'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Screen>
      <TextField
        testID="routine-name"
        label={t('routine.name')}
        value={name}
        onChangeText={v => {
          setName(v);
          setNameError(undefined);
        }}
        error={nameError}
      />
      <TextField label={t('routine.notes')} value={notes} onChangeText={setNotes} multiline />

      <SectionHeader title={t('routine.exercises')} />
      <Card>
        <Chip
          testID="routine-same-for-all"
          label={t('routine.sameForAll')}
          selected={same}
          onPress={toggleSame}
        />
        {same ? (
          <>
            <AppText variant="caption" tone="muted" style={{ marginTop: spacing.sm }}>
              {t('routine.sameForAllHint')}
            </AppText>
            <View style={[stepperRow, { marginTop: spacing.sm }]}>
              <Stepper
                testID="shared-sets"
                label={t('routine.sets')}
                value={shared.targetSets}
                min={1}
                max={20}
                onChange={v => setShared({ targetSets: v })}
              />
              <Stepper
                testID="shared-reps"
                label={t('routine.reps')}
                value={shared.reps}
                min={1}
                max={100}
                onChange={v => setShared({ reps: v })}
              />
              <Stepper
                testID="shared-rest"
                label={t('routine.rest')}
                value={shared.restSec}
                step={15}
                min={0}
                max={600}
                format={v => t('routine.seconds', { count: v })}
                onChange={v => setShared({ restSec: v })}
              />
            </View>
          </>
        ) : null}
      </Card>
      {items.map((item, index) => {
        const ex = byId[item.exerciseId];
        const linkedNext =
          !!item.supersetGroup && items[index + 1]?.supersetGroup === item.supersetGroup;
        return (
          <View key={item.key} style={{ gap: spacing.xs }}>
            <Card>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <View style={{ flex: 1 }}>
                  <AppText variant="heading">{ex?.name ?? t('routine.missingExercise')}</AppText>
                  {item.supersetGroup ? (
                    <AppText variant="caption" tone="accent">
                      {t('routine.superset')}
                    </AppText>
                  ) : null}
                </View>
                <IconButton
                  icon="up"
                  label={t('routine.moveUp', { name: ex?.name ?? '' })}
                  onPress={() => move(index, -1)}
                  disabled={index === 0}
                />
                <IconButton
                  icon="down"
                  label={t('routine.moveDown', { name: ex?.name ?? '' })}
                  onPress={() => move(index, 1)}
                  disabled={index === items.length - 1}
                />
                <IconButton
                  icon="trash"
                  label={t('routine.removeExercise', { name: ex?.name ?? '' })}
                  onPress={() => setItems(prev => prev.filter(i => i.key !== item.key))}
                />
              </View>
              {same ? (
                <AppText variant="meta" tone="muted" style={{ marginTop: spacing.xs }}>
                  {t('routine.summary', {
                    sets: item.targetSets,
                    reps: item.reps,
                    rest: t('routine.seconds', { count: item.restSec }),
                  })}
                </AppText>
              ) : (
                <View style={[stepperRow, { marginTop: spacing.sm }]}>
                  <Stepper
                    label={t('routine.sets')}
                    value={item.targetSets}
                    min={1}
                    max={20}
                    onChange={v => patch(item.key, { targetSets: v })}
                  />
                  <Stepper
                    label={t('routine.reps')}
                    value={item.reps}
                    min={1}
                    max={100}
                    onChange={v => patch(item.key, { reps: v })}
                  />
                  <Stepper
                    label={t('routine.rest')}
                    value={item.restSec}
                    step={15}
                    min={0}
                    max={600}
                    format={v => t('routine.seconds', { count: v })}
                    onChange={v => patch(item.key, { restSec: v })}
                  />
                </View>
              )}
            </Card>
            {index < items.length - 1 ? (
              <View style={{ alignItems: 'center' }}>
                <Chip
                  label={linkedNext ? t('routine.unlinkSuperset') : t('routine.linkSuperset')}
                  selected={linkedNext}
                  onPress={() => toggleSuperset(index)}
                />
              </View>
            ) : null}
          </View>
        );
      })}
      <Button
        kind="secondary"
        icon="plus"
        label={t('routine.addExercises')}
        onPress={() => navigation.navigate('ExercisePicker', { mode: 'routine' })}
        testID="routine-add-exercises"
      />
      <Button
        label={t('common.save')}
        icon="check"
        onPress={save}
        loading={saving}
        testID="routine-save"
      />
    </Screen>
  );
}
