import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useTheme } from '@/theme/ThemeProvider';
import { fromKg, parseDecimal, roundForDisplay, toKg, type WeightUnit } from '@/domain/units';
import type { SetLogRow } from '@/db/schema';
import { AppText, Icon } from '@/components/ui';

export type SetType = SetLogRow['type'];
const TYPES: SetType[] = ['normal', 'warmup', 'drop', 'failure'];

export type SetValues = { type: SetType; weightKg: number; reps: number; rpe: number | null };

type Props = {
  set: SetLogRow;
  /** Number shown for working sets (warm-ups show W). */
  label: string;
  unit: WeightUnit;
  previous?: string;
  showWeight: boolean;
  onChange: (values: Partial<SetValues>) => void;
  onToggleDone: (values: SetValues) => void;
  onDelete: () => void;
  testID?: string;
};

const toText = (n: number) => (n ? String(roundForDisplay(n, 2)) : '');

export function SetRow({
  set,
  label,
  unit,
  previous,
  showWeight,
  onChange,
  onToggleDone,
  onDelete,
  testID,
}: Props) {
  const { t } = useTranslation();
  const { colors, radius, typography } = useTheme();
  const done = set.completedAt !== null;
  const [weight, setWeight] = useState(toText(fromKg(set.weightKg, unit)));
  const [reps, setReps] = useState(set.reps ? String(set.reps) : '');
  const [rpe, setRpe] = useState(set.rpe ? String(set.rpe) : '');

  useEffect(() => {
    setWeight(toText(fromKg(set.weightKg, unit)));
    setReps(set.reps ? String(set.reps) : '');
    setRpe(set.rpe ? String(set.rpe) : '');
  }, [set.weightKg, set.reps, set.rpe, unit]);

  const values = (): SetValues => {
    const w = parseDecimal(weight);
    const r = Math.round(parseDecimal(reps));
    const e = parseDecimal(rpe);
    return {
      type: set.type,
      weightKg: Number.isFinite(w) && w > 0 ? toKg(w, unit) : 0,
      reps: Number.isFinite(r) && r > 0 ? r : 0,
      rpe: Number.isFinite(e) && e > 0 ? Math.min(10, e) : null,
    };
  };

  const commit = () => {
    const v = values();
    onChange({ weightKg: v.weightKg, reps: v.reps, rpe: v.rpe });
  };

  const cycleType = () => {
    const next = TYPES[(TYPES.indexOf(set.type) + 1) % TYPES.length];
    onChange({ type: next });
  };

  const input = [
    typography.number,
    { fontSize: 17, fontVariant: ['tabular-nums' as const] },
    styles.input,
    {
      color: colors.text,
      backgroundColor: done ? 'transparent' : colors.surfaceRaised,
      borderColor: done ? 'transparent' : colors.border,
      borderWidth: StyleSheet.hairlineWidth,
      borderRadius: radius.sm,
    },
  ];

  const typeLabel = set.type === 'normal' ? label : t(`setType.short.${set.type}`);
  return (
    <View
      testID={testID}
      style={[styles.row, done && { backgroundColor: colors.surface, borderRadius: radius.md }]}
    >
      <Pressable
        onPress={cycleType}
        onLongPress={onDelete}
        accessibilityRole="button"
        accessibilityLabel={t('set.typeButton', { label, type: t(`setType.${set.type}`) })}
        accessibilityHint={t('set.typeHint')}
        style={styles.type}
      >
        <AppText
          variant="number"
          style={{ fontSize: 16 }}
          tone={set.type === 'normal' ? 'default' : 'muted'}
        >
          {typeLabel}
        </AppText>
      </Pressable>
      <AppText variant="meta" tone="faint" style={styles.prev} numberOfLines={1}>
        {previous ?? '–'}
      </AppText>
      {showWeight ? (
        <TextInput
          testID={testID ? `${testID}-weight` : undefined}
          value={weight}
          onChangeText={setWeight}
          onEndEditing={commit}
          keyboardType="decimal-pad"
          placeholder={unit}
          placeholderTextColor={colors.textFaint}
          accessibilityLabel={t('set.weightLabel', { label, unit: t(`units.${unit}`) })}
          maxFontSizeMultiplier={1.4}
          selectTextOnFocus
          style={input}
        />
      ) : null}
      <TextInput
        testID={testID ? `${testID}-reps` : undefined}
        value={reps}
        onChangeText={setReps}
        onEndEditing={commit}
        keyboardType="number-pad"
        placeholder={t('set.repsShort')}
        placeholderTextColor={colors.textFaint}
        accessibilityLabel={t('set.repsLabel', { label })}
        maxFontSizeMultiplier={1.4}
        selectTextOnFocus
        style={input}
      />
      <TextInput
        value={rpe}
        onChangeText={setRpe}
        onEndEditing={commit}
        keyboardType="decimal-pad"
        placeholder={t('set.rpeShort')}
        placeholderTextColor={colors.textFaint}
        accessibilityLabel={t('set.rpeLabel', { label })}
        maxFontSizeMultiplier={1.4}
        selectTextOnFocus
        style={[input, styles.rpe]}
      />
      <Pressable
        testID={testID ? `${testID}-done` : undefined}
        onPress={() => onToggleDone(values())}
        accessibilityRole="checkbox"
        accessibilityState={{ checked: done }}
        accessibilityLabel={t('set.doneLabel', { label })}
        style={[
          styles.check,
          {
            borderRadius: radius.md,
            backgroundColor: done ? colors.text : colors.surfaceRaised,
            borderColor: done ? colors.text : colors.borderStrong,
            borderWidth: StyleSheet.hairlineWidth,
          },
        ]}
      >
        <Icon name="check" color={done ? colors.background : colors.textMuted} />
      </Pressable>
      {set.isPr ? (
        <View
          style={[styles.pr, { backgroundColor: colors.accent }]}
          accessibilityLabel={t('set.pr')}
        >
          <Icon name="trophy" size={12} color={colors.onAccent} />
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 52, paddingHorizontal: 4 },
  type: { width: 40, height: 48, alignItems: 'center', justifyContent: 'center' },
  prev: { width: 64 },
  input: { flex: 1, minWidth: 52, height: 48, textAlign: 'center', paddingVertical: 0 },
  rpe: { flex: 0.7 },
  check: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  pr: {
    position: 'absolute',
    right: 0,
    top: 0,
    width: 18,
    height: 18,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
