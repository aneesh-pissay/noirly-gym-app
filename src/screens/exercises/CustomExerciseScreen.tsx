import React, { useEffect, useState } from 'react';
import { Alert, View } from 'react-native';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useTranslation } from 'react-i18next';
import { useTheme } from '@/theme/ThemeProvider';
import {
  createCustomExercise,
  getExercise,
  setCustomMedia,
  updateCustomExercise,
} from '@/db/repos/exercises';
import { pickAndStoreMedia, type PickedMedia } from '@/services/media';
import { refreshCatalog } from '@/state/catalog';
import { MUSCLE_REGIONS, type MuscleRegion } from '@/domain/muscles';
import { toRegions } from '@/domain/summary';
import { PICKABLE_EQUIPMENT } from '@/domain/equipment';
import type { RootScreenProps } from '@/navigation/types';
import { BodyMap } from '@/components/bodymap/BodyMap';
import { AppText, Button, Card, Chip, Screen, SectionHeader, TextField } from '@/components/ui';

const BENCH_TYPES = ['none', 'flat', 'incline', 'decline', 'upright'] as const;
const EXERCISE_TYPES = ['weight_reps', 'bodyweight_reps', 'duration'] as const;

const schema = z.object({
  name: z.string().trim().min(1, 'custom.errors.name').max(80, 'custom.errors.nameLong'),
  equipment: z.array(z.string()),
  primaryMuscles: z.array(z.enum(MUSCLE_REGIONS)).min(1, 'custom.errors.muscles'),
  secondaryMuscles: z.array(z.enum(MUSCLE_REGIONS)),
  benchType: z.enum(BENCH_TYPES),
  exerciseType: z.enum(EXERCISE_TYPES),
  isUnilateral: z.boolean(),
  isFloor: z.boolean(),
  instructions: z.string().max(2000),
});

type FormValues = z.infer<typeof schema>;

const EMPTY: FormValues = {
  name: '',
  equipment: ['Dumbbell'],
  primaryMuscles: [],
  secondaryMuscles: [],
  benchType: 'none',
  exerciseType: 'weight_reps',
  isUnilateral: false,
  isFloor: false,
  instructions: '',
};

export function CustomExerciseScreen({ navigation, route }: RootScreenProps<'CustomExercise'>) {
  const exerciseId = route.params?.exerciseId;
  const { t } = useTranslation();
  const { spacing } = useTheme();
  const [mode, setMode] = useState<'primary' | 'secondary'>('primary');
  const [media, setMedia] = useState<PickedMedia | null>(null);
  const { control, handleSubmit, reset, watch, setValue, formState } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: EMPTY,
  });

  useEffect(() => {
    navigation.setOptions({ title: exerciseId ? t('custom.editTitle') : t('custom.title') });
    if (!exerciseId) {
      return;
    }
    getExercise(exerciseId).then(e => {
      if (e) {
        reset({
          name: e.name,
          equipment: e.equipment,
          primaryMuscles: toRegions(e.primaryMuscles),
          secondaryMuscles: toRegions(e.secondaryMuscles),
          benchType: e.benchType,
          exerciseType: (EXERCISE_TYPES as readonly string[]).includes(e.exerciseType)
            ? (e.exerciseType as FormValues['exerciseType'])
            : 'weight_reps',
          isUnilateral: e.isUnilateral,
          isFloor: e.isFloor,
          instructions: (e.instructions ?? []).join('\n'),
        });
      }
    });
  }, [exerciseId, navigation, reset, t]);

  const primary = watch('primaryMuscles');
  const secondary = watch('secondaryMuscles');
  const equipment = watch('equipment');

  const toggleMuscle = (r: MuscleRegion) => {
    if (mode === 'primary') {
      const next = primary.includes(r) ? primary.filter(x => x !== r) : [...primary, r];
      setValue('primaryMuscles', next, { shouldValidate: formState.isSubmitted });
      setValue(
        'secondaryMuscles',
        secondary.filter(x => x !== r),
      );
    } else {
      const next = secondary.includes(r) ? secondary.filter(x => x !== r) : [...secondary, r];
      setValue('secondaryMuscles', next);
      setValue(
        'primaryMuscles',
        primary.filter(x => x !== r),
      );
    }
  };

  const toggleEquipment = (eq: string) =>
    setValue(
      'equipment',
      equipment.includes(eq) ? equipment.filter(x => x !== eq) : [...equipment, eq],
    );

  const pickMedia = async () => {
    try {
      const picked = await pickAndStoreMedia();
      if (picked) {
        setMedia(picked);
      }
    } catch {
      Alert.alert(t('media.errorTitle'), t('media.errorBody'));
    }
  };

  const onSubmit = handleSubmit(async values => {
    const input = {
      ...values,
      name: values.name.trim(),
      instructions: values.instructions
        .split('\n')
        .map(s => s.trim())
        .filter(Boolean),
    };
    let id = exerciseId;
    if (id) {
      await updateCustomExercise(id, input);
    } else {
      id = await createCustomExercise(input);
    }
    if (media) {
      await setCustomMedia(id, media);
    }
    await refreshCatalog();
    if (exerciseId) {
      navigation.goBack();
    } else {
      navigation.replace('ExerciseDetail', { exerciseId: id });
    }
  });

  const errorText = (key?: string) => (key ? t(key) : undefined);

  return (
    <Screen>
      <Controller
        control={control}
        name="name"
        render={({ field, fieldState }) => (
          <TextField
            testID="custom-name"
            label={t('custom.name')}
            value={field.value}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            error={errorText(fieldState.error?.message)}
            autoCapitalize="words"
          />
        )}
      />

      <Card>
        <SectionHeader title={t('custom.muscles')} />
        <View style={{ flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.sm }}>
          <Chip
            label={t('custom.primary')}
            selected={mode === 'primary'}
            onPress={() => setMode('primary')}
            testID="mode-primary"
          />
          <Chip
            label={t('custom.secondary')}
            selected={mode === 'secondary'}
            onPress={() => setMode('secondary')}
            testID="mode-secondary"
          />
        </View>
        <AppText variant="caption" tone="muted">
          {t('custom.musclesHint')}
        </AppText>
        <BodyMap
          selected={primary}
          secondary={secondary}
          onToggle={toggleMuscle}
          height={300}
          testID="custom-bodymap"
        />
        <AppText variant="caption">
          {primary.map(m => t(`muscles.${m}`)).join(', ') || t('custom.noneSelected')}
        </AppText>
        {formState.errors.primaryMuscles?.message ? (
          <AppText variant="caption" tone="danger">
            {t(formState.errors.primaryMuscles.message)}
          </AppText>
        ) : null}
      </Card>

      <Card>
        <SectionHeader title={t('custom.equipment')} />
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
          {PICKABLE_EQUIPMENT.map(eq => (
            <Chip
              key={eq}
              label={t(`equipment.${eq}`, { defaultValue: eq })}
              selected={equipment.includes(eq)}
              onPress={() => toggleEquipment(eq)}
            />
          ))}
        </View>
      </Card>

      <Card>
        <SectionHeader title={t('custom.details')} />
        <Controller
          control={control}
          name="exerciseType"
          render={({ field }) => (
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
              {EXERCISE_TYPES.map(type => (
                <Chip
                  key={type}
                  label={t(`exerciseType.${type}`)}
                  selected={field.value === type}
                  onPress={() => field.onChange(type)}
                />
              ))}
            </View>
          )}
        />
        <AppText variant="label" tone="muted" style={{ marginTop: spacing.md }}>
          {t('custom.bench').toUpperCase()}
        </AppText>
        <Controller
          control={control}
          name="benchType"
          render={({ field }) => (
            <View
              style={{
                flexDirection: 'row',
                flexWrap: 'wrap',
                gap: spacing.sm,
                marginTop: spacing.sm,
              }}
            >
              {BENCH_TYPES.map(b => (
                <Chip
                  key={b}
                  label={t(`bench.${b}`)}
                  selected={field.value === b}
                  onPress={() => field.onChange(b)}
                />
              ))}
            </View>
          )}
        />
        <View
          style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginTop: spacing.md }}
        >
          <Controller
            control={control}
            name="isUnilateral"
            render={({ field }) => (
              <Chip
                label={t('exercise.unilateral')}
                selected={field.value}
                onPress={() => field.onChange(!field.value)}
              />
            )}
          />
          <Controller
            control={control}
            name="isFloor"
            render={({ field }) => (
              <Chip
                label={t('exercise.floor')}
                selected={field.value}
                onPress={() => field.onChange(!field.value)}
              />
            )}
          />
        </View>
      </Card>

      <Controller
        control={control}
        name="instructions"
        render={({ field }) => (
          <TextField
            label={t('custom.instructions')}
            placeholder={t('custom.instructionsHint')}
            value={field.value}
            onChangeText={field.onChange}
            multiline
          />
        )}
      />

      <Card>
        <SectionHeader title={t('custom.media')} />
        <AppText tone="muted" variant="caption">
          {media
            ? t('custom.mediaPicked', { type: t(`media.type.${media.type}`) })
            : t('custom.mediaHint')}
        </AppText>
        <Button
          kind="secondary"
          icon="image"
          label={media ? t('media.change') : t('media.add')}
          onPress={pickMedia}
          testID="custom-pick-media"
        />
      </Card>

      <Button
        label={t('common.save')}
        icon="check"
        onPress={onSubmit}
        loading={formState.isSubmitting}
        testID="custom-save"
      />
    </Screen>
  );
}
