/**
 * Small original line-icon set drawn with react-native-svg (24×24 grid).
 */
import React from 'react';
import Svg, { Circle, Path, Rect } from 'react-native-svg';

export type IconName =
  | 'plus'
  | 'minus'
  | 'link2'
  | 'check'
  | 'close'
  | 'chevronRight'
  | 'chevronLeft'
  | 'timer'
  | 'trophy'
  | 'trash'
  | 'edit'
  | 'dumbbell'
  | 'list'
  | 'chart'
  | 'more'
  | 'search'
  | 'play'
  | 'copy'
  | 'up'
  | 'down'
  | 'calendar'
  | 'book'
  | 'scale'
  | 'settings'
  | 'info'
  | 'image'
  | 'link'
  | 'filter';

type Props = { name: IconName; size?: number; color: string; strokeWidth?: number };

export function Icon({ name, size = 22, color, strokeWidth = 1.75 }: Props) {
  const p = {
    stroke: color,
    strokeWidth,
    fill: 'none',
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
  };
  const body = (() => {
    switch (name) {
      case 'plus':
        return <Path d="M12 5v14M5 12h14" {...p} />;
      case 'minus':
        return <Path d="M5 12h14" {...p} />;
      case 'link2':
        return <Path d="M8 7v10M16 7v10M8 12h8" {...p} />;
      case 'check':
        return <Path d="M5 12.5l4.5 4.5L19 7.5" {...p} />;
      case 'filter':
        return (
          <>
            <Path d="M4 7h16M7 12h10M10 17h4" {...p} />
          </>
        );
      case 'close':
        return <Path d="M6 6l12 12M18 6L6 18" {...p} />;
      case 'chevronRight':
        return <Path d="M9 5l7 7-7 7" {...p} />;
      case 'chevronLeft':
        return <Path d="M15 5l-7 7 7 7" {...p} />;
      case 'up':
        return <Path d="M6 15l6-6 6 6" {...p} />;
      case 'down':
        return <Path d="M6 9l6 6 6-6" {...p} />;
      case 'timer':
        return (
          <>
            <Circle cx={12} cy={13} r={7.5} {...p} />
            <Path d="M12 13V9.5M10 3h4" {...p} />
          </>
        );
      case 'trophy':
        return (
          <Path
            d="M8 4h8v5a4 4 0 01-8 0V4zM8 6H5a3 3 0 003 4M16 6h3a3 3 0 01-3 4M12 13v4M8.5 20h7M10 17h4"
            {...p}
          />
        );
      case 'trash':
        return <Path d="M5 7h14M10 7V5h4v2M7 7l1 12h8l1-12" {...p} />;
      case 'edit':
        return <Path d="M5 19h4L19 9l-4-4L5 15v4z" {...p} />;
      case 'dumbbell':
        return <Path d="M3 10v4M21 10v4M6 7v10M18 7v10M6 12h12" {...p} />;
      case 'list':
        return <Path d="M9 7h11M9 12h11M9 17h11M4.5 7h.01M4.5 12h.01M4.5 17h.01" {...p} />;
      case 'chart':
        return <Path d="M4 20V4M4 20h16M8 16l4-5 3 3 5-7" {...p} />;
      case 'more':
        return (
          <>
            <Circle cx={5} cy={12} r={1.2} {...p} />
            <Circle cx={12} cy={12} r={1.2} {...p} />
            <Circle cx={19} cy={12} r={1.2} {...p} />
          </>
        );
      case 'search':
        return (
          <>
            <Circle cx={11} cy={11} r={6.5} {...p} />
            <Path d="M16 16l4.5 4.5" {...p} />
          </>
        );
      case 'play':
        return <Path d="M8 5.5v13l10.5-6.5L8 5.5z" {...p} />;
      case 'copy':
        return (
          <>
            <Rect x={8} y={8} width={11} height={11} rx={2} {...p} />
            <Path d="M5 15V6a1 1 0 011-1h9" {...p} />
          </>
        );
      case 'calendar':
        return (
          <>
            <Rect x={4} y={5.5} width={16} height={14} rx={2} {...p} />
            <Path d="M4 10h16M8.5 3.5v4M15.5 3.5v4" {...p} />
          </>
        );
      case 'book':
        return <Path d="M5 4.5h10a3 3 0 013 3V20H8a3 3 0 01-3-3V4.5zM5 17a3 3 0 013-3h10" {...p} />;
      case 'scale':
        return (
          <>
            <Rect x={4} y={4} width={16} height={16} rx={3} {...p} />
            <Path d="M9 9a4 4 0 016 0l-3 3" {...p} />
          </>
        );
      case 'settings':
        return (
          <>
            <Circle cx={12} cy={12} r={3} {...p} />
            <Path
              d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1"
              {...p}
            />
          </>
        );
      case 'info':
        return (
          <>
            <Circle cx={12} cy={12} r={8.5} {...p} />
            <Path d="M12 11v5M12 8h.01" {...p} />
          </>
        );
      case 'image':
        return (
          <>
            <Rect x={4} y={5} width={16} height={14} rx={2} {...p} />
            <Path d="M4 16l5-5 4 4 2-2 5 5" {...p} />
          </>
        );
      case 'link':
        return (
          <Path
            d="M10 14l4-4M8.5 11.5l-2 2a3 3 0 004 4l2-2M15.5 12.5l2-2a3 3 0 00-4-4l-2 2"
            {...p}
          />
        );
    }
  })();
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" accessible={false}>
      {body}
    </Svg>
  );
}
