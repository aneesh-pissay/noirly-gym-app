/**
 * Front and back body map. Tapping a region toggles it (when onToggle is given);
 * `intensity` shades regions by a value from 0 to 1 (e.g. sets per week).
 */
import React, { memo, useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle, G, Path } from 'react-native-svg';
import { useTranslation } from 'react-i18next';
import { useTheme } from '@/theme/ThemeProvider';
import type { MuscleRegion } from '@/domain/muscles';
import { AppText } from '@/components/ui';
import { BACK_REGIONS, FRONT_REGIONS, HEAD, SILHOUETTE, type RegionShape } from './shapes';

export type BodyMapProps = {
  selected?: MuscleRegion[];
  /** 0–1 per region; overrides selection colouring when provided. */
  intensity?: Partial<Record<MuscleRegion, number>>;
  /** Secondary regions drawn at half strength (exercise detail). */
  secondary?: MuscleRegion[];
  onToggle?: (region: MuscleRegion) => void;
  height?: number;
  showLabels?: boolean;
  testID?: string;
};

function Figure({
  regions,
  fillFor,
  onToggle,
  labelFor,
  selected,
  outline,
  base,
  testID,
}: {
  regions: RegionShape[];
  fillFor: (r: MuscleRegion) => { color: string; opacity: number };
  onToggle?: (r: MuscleRegion) => void;
  labelFor: (r: MuscleRegion) => string;
  selected: Set<MuscleRegion>;
  outline: string;
  base: string;
  testID?: string;
}) {
  return (
    <Svg viewBox="0 0 200 400" width="100%" height="100%" testID={testID}>
      <Circle cx={HEAD.cx} cy={HEAD.cy} r={HEAD.r} fill={base} stroke={outline} strokeWidth={1.5} />
      <Path d={SILHOUETTE} fill={base} stroke={outline} strokeWidth={1.5} strokeLinejoin="round" />
      {regions.map(shape => {
        const { color, opacity } = fillFor(shape.region);
        return (
          <G
            key={shape.region}
            onPress={onToggle ? () => onToggle(shape.region) : undefined}
            accessible={!!onToggle}
            accessibilityRole={onToggle ? 'checkbox' : undefined}
            accessibilityLabel={labelFor(shape.region)}
            accessibilityState={onToggle ? { checked: selected.has(shape.region) } : undefined}
          >
            {shape.paths.map((d, i) => (
              <Path
                key={i}
                d={d}
                fill={color}
                fillOpacity={opacity}
                stroke={outline}
                strokeWidth={0.8}
                testID={testID ? `${testID}-${shape.region}-${i}` : undefined}
              />
            ))}
          </G>
        );
      })}
    </Svg>
  );
}

function BodyMapInner({
  selected = [],
  intensity,
  secondary = [],
  onToggle,
  height = 300,
  showLabels = true,
  testID,
}: BodyMapProps) {
  const { colors } = useTheme();
  const { t } = useTranslation();
  const selectedSet = useMemo(() => new Set(selected), [selected]);
  const secondarySet = useMemo(() => new Set(secondary), [secondary]);

  const fillFor = (r: MuscleRegion) => {
    if (intensity) {
      const v = Math.max(0, Math.min(1, intensity[r] ?? 0));
      return v > 0
        ? { color: colors.accent, opacity: 0.2 + 0.8 * v }
        : { color: colors.bodyBase, opacity: 1 };
    }
    if (selectedSet.has(r)) {
      return { color: colors.accent, opacity: 1 };
    }
    if (secondarySet.has(r)) {
      return { color: colors.accent, opacity: 0.45 };
    }
    return { color: colors.surfaceRaised, opacity: 1 };
  };
  const labelFor = (r: MuscleRegion) => t(`muscles.${r}`);

  return (
    <View style={[styles.row, { height }]} testID={testID}>
      {(['front', 'back'] as const).map(side => (
        <View key={side} style={styles.figure}>
          <Figure
            regions={side === 'front' ? FRONT_REGIONS : BACK_REGIONS}
            fillFor={fillFor}
            onToggle={onToggle}
            labelFor={labelFor}
            selected={selectedSet}
            outline={colors.bodyOutline}
            base={colors.bodyBase}
            testID={testID ? `${testID}-${side}` : undefined}
          />
          {showLabels ? (
            <AppText variant="caption" tone="faint" center>
              {t(`bodyMap.${side}`)}
            </AppText>
          ) : null}
        </View>
      ))}
    </View>
  );
}

export const BodyMap = memo(BodyMapInner);

/** Normalises raw values (e.g. sets) to 0–1 for the heat map. */
export function toIntensity(
  values: Partial<Record<MuscleRegion, number>>,
  cap?: number,
): Partial<Record<MuscleRegion, number>> {
  const max = cap ?? Math.max(1, ...Object.values(values).map(v => v ?? 0));
  const out: Partial<Record<MuscleRegion, number>> = {};
  for (const [k, v] of Object.entries(values) as Array<[MuscleRegion, number]>) {
    out[k] = Math.min(1, v / max);
  }
  return out;
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 8 },
  figure: { flex: 1, gap: 4 },
});
