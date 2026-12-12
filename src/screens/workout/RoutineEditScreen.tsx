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

let keyCounter = 0;
const nextKey = () => `k${++keyCounter}`;

export function RoutineEditScreen({ navigation, route }: RootScreenProps<'RoutineEdit'>) {
  const routineId = route.params?.routineId;
  const { t } = useTranslation();
  const { spacing } = useTheme();
  const restDefault = useSettings(s => s.restDefaultSec);
  const byId = useCatalog(s => s.byId);
  const refreshCatalog = useCatalog(s => s.refresh);
  const [name, setName] = useState('');
  const [notes, setNotes] = useState('');
  const [items, setItems] = useState<Item[]>([]);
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
          setItems(r.items.map(i => ({ ...i, key: nextKey() })));
        }
      });
    }
  }, [routineId, navigation, t, refreshCatalog]);

  // Exercises chosen in the picker come back through the picker store.
  useFocusEffect(
    useCallback(() => {
      const picked = usePicker.getState().take();
      if (picked?.length) {
        setItems(prev => [
          ...prev,
          ...picked.map(exerciseId => ({
            key: nextKey(),
            exerciseId,
            targetSets: 3,
            repMin: 8,
            repMax: 12,
            restSec: restDefault,
            supersetGroup: null,
          })),
        ]);
      }
    }, [restDefault]),
  );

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
        items: items.map(({ key: _key, ...rest }) => ({
          ...rest,
          repMax: Math.max(rest.repMin, rest.repMax),
        })),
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
              <View
                style={{
                  flexDirection: 'row',
                  flexWrap: 'wrap',
                  gap: spacing.md,
                  justifyContent: 'space-between',
                  marginTop: spacing.sm,
                }}
              >
                <Stepper
                  label={t('routine.sets')}
                  value={item.targetSets}
                  min={1}
                  max={20}
                  onChange={v => patch(item.key, { targetSets: v })}
                />
                <Stepper
                  label={t('routine.repMin')}
                  value={item.repMin}
                  min={1}
                  max={100}
                  onChange={v => patch(item.key, { repMin: v })}
                />
                <Stepper
                  label={t('routine.repMax')}
                  value={item.repMax}
                  min={1}
                  max={100}
                  onChange={v => patch(item.key, { repMax: v })}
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
