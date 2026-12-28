import React, { memo } from 'react';
import Svg, { Circle, Path } from 'react-native-svg';
import type { Muscle } from '@/data/muscles';
import { useTheme } from '@/theme/theme';
import { BACK_REGIONS, FRONT_REGIONS, HEAD, SILHOUETTE } from './shapes';

const FRONT = new Set(FRONT_REGIONS.map(r => r.region));

/** The side that shows the main muscle (the first one listed). */
export const sideFor = (muscles: Muscle[]): 'front' | 'back' =>
  FRONT.has(muscles[0]) ? 'front' : 'back';

const LEGS = new Set<Muscle>(['glutes', 'quads', 'hamstrings', 'calves', 'adductors']);

/** Close-up of the upper or lower body, for small pictures. */
export function closeUp(muscles: Muscle[]): string {
  return LEGS.has(muscles[0]) ? '0 190 200 200' : '0 5 200 200';
}

type Props = {
  muscles: Muscle[];
  side: 'front' | 'back';
  height: number;
  /** Square part of the 200 x 400 drawing to show instead of all of it. */
  crop?: string;
};

/** Body outline with the trained muscles lit. */
export const BodyFigure = memo(function Figure({ muscles, side, height, crop }: Props) {
  const { colors } = useTheme();
  return (
    <Svg
      width={crop ? height : height / 2}
      height={height}
      viewBox={crop ?? '0 0 200 400'}
      accessible={false}
    >
      <Circle cx={HEAD.cx} cy={HEAD.cy} r={HEAD.r} fill={colors.body} />
      <Path d={SILHOUETTE} fill={colors.body} />
      {(side === 'front' ? FRONT_REGIONS : BACK_REGIONS)
        .filter(r => muscles.includes(r.region))
        .flatMap(r =>
          r.paths.map((d, i) => <Path key={r.region + i} d={d} fill={colors.muscle} />),
        )}
    </Svg>
  );
});
