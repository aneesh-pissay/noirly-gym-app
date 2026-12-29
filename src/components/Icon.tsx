import React from 'react';
import Svg, { Path } from 'react-native-svg';

/** The app's few line icons, on a 24 x 24 grid. */
const PATHS = {
  check: 'M5 12.5l4.5 4.5L19 7.5',
  chevron: 'M9 5l7 7-7 7',
  back: 'M15 5l-7 7 7 7',
  close: 'M6 6l12 12M18 6L6 18',
  today: 'M4 11l8-7 8 7v9h-5.5v-6h-5v6H4z',
  calendar: 'M5 6h14v14H5zM5 10.5h14M9 3.5V7M15 3.5V7',
  dumbbell: 'M9 12h6M6 7h3v10H6zM15 7h3v10h-3zM3 10v4M21 10v4',
  person: 'M12 3a2 2 0 1 0 0 4 2 2 0 1 0 0-4M4.5 10h15M12 10v5M12 15l-3.5 6M12 15l3.5 6',
  sliders:
    'M4 7h7M15 7h5M13 5a2 2 0 1 0 0 4 2 2 0 1 0 0-4M4 17h3M11 17h9M9 15a2 2 0 1 0 0 4 2 2 0 1 0 0-4',
} as const;

export type IconName = keyof typeof PATHS;
type Props = { name: IconName; color: string; size?: number };

export function Icon({ name, color, size = 22 }: Props) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" accessible={false}>
      <Path
        d={PATHS[name]}
        stroke={color}
        strokeWidth={1.75}
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
    </Svg>
  );
}
