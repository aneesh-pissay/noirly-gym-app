import React from 'react';
import Svg, { G, Path } from 'react-native-svg';
import { ICONS, type Drawing, type IconName } from '@/theme/icons';

export type { IconName };
type Props = {
  name: IconName;
  color: string;
  size?: number;
  /** Fills the icon in. This is the color behind it, for the marks cut out of it. */
  filledOn?: string;
};

/** Says the same as the words beside it, so screen readers pass over it. */
export function Icon({ name, color, size = 24, filledOn }: Props) {
  const { body, inside, picked, line, solid, weight = 2, turn = 0 }: Drawing = ICONS[name];
  const mark = body && filledOn ? filledOn : color;
  const path = (d: string | undefined, stroke: string, fill: string) =>
    d ? (
      <Path
        d={d}
        stroke={stroke}
        fill={fill}
        strokeWidth={weight}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    ) : null;
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" accessible={false}>
      <G rotation={turn} origin="12, 12">
        {path(body, color, filledOn ? color : 'none')}
        {path(filledOn ? picked : undefined, color, color)}
        {path(line, color, 'none')}
        {path(solid, mark, mark)}
        {path(inside, mark, 'none')}
      </G>
    </Svg>
  );
}
