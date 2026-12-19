/**
 * Original stylised human figure for Noirly Gym, drawn on a 200 × 400 grid per view.
 * Each region is defined once for the figure's right-hand side of the page's left
 * half (x < 100) and mirrored, so both sides stay symmetrical.
 */
import type { MuscleRegion } from '@/domain/muscles';

type Pt = [number, number];

const mirror = (pts: Pt[]): Pt[] => pts.map(([x, y]) => [200 - x, y] as Pt);

function toPath(pts: Pt[]): string {
  return `M${pts.map(([x, y]) => `${x} ${y}`).join(' L')} Z`;
}

/** Smooth closed path through points (Catmull-Rom → cubic Bézier). */
function smooth(pts: Pt[]): string {
  const n = pts.length;
  let d = `M${pts[0][0]} ${pts[0][1]}`;
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n];
    const p1 = pts[i];
    const p2 = pts[(i + 1) % n];
    const p3 = pts[(i + 2) % n];
    const c1: Pt = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2: Pt = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${c1[0].toFixed(1)} ${c1[1].toFixed(1)} ${c2[0].toFixed(1)} ${c2[1].toFixed(1)} ${
      p2[0]
    } ${p2[1]}`;
  }
  return `${d} Z`;
}

const pair = (pts: Pt[], round = true): string[] =>
  round ? [smooth(pts), smooth(mirror(pts))] : [toPath(pts), toPath(mirror(pts))];

export type RegionShape = { region: MuscleRegion; paths: string[] };

const SILHOUETTE_HALF: Pt[] = [
  [100, 50],
  [91, 53],
  [78, 61],
  [62, 67],
  [53, 77],
  [50, 98],
  [51, 132],
  [46, 176],
  [43, 196],
  [52, 199],
  [58, 181],
  [66, 141],
  [70, 113],
  [73, 150],
  [70, 172],
  [66, 228],
  [69, 280],
  [70, 350],
  [64, 382],
  [86, 385],
  [89, 350],
  [93, 282],
  [97, 238],
  [100, 202],
];

export const SILHOUETTE: string = toPath([
  ...SILHOUETTE_HALF,
  ...mirror(SILHOUETTE_HALF).reverse(),
]);

export const HEAD = { cx: 100, cy: 28, r: 19 };

export const FRONT_REGIONS: RegionShape[] = [
  {
    region: 'traps',
    paths: pair([
      [93, 54],
      [80, 62],
      [93, 64],
    ]),
  },
  {
    region: 'frontDelts',
    paths: pair([
      [79, 64],
      [66, 69],
      [62, 86],
      [71, 94],
      [79, 82],
    ]),
  },
  {
    region: 'sideDelts',
    paths: pair([
      [64, 69],
      [56, 77],
      [54, 94],
      [61, 88],
    ]),
  },
  {
    region: 'chest',
    paths: pair([
      [98, 67],
      [81, 67],
      [74, 94],
      [85, 105],
      [98, 103],
    ]),
  },
  {
    region: 'biceps',
    paths: pair([
      [61, 96],
      [70, 99],
      [68, 131],
      [57, 128],
    ]),
  },
  {
    region: 'forearms',
    paths: pair([
      [56, 134],
      [67, 136],
      [61, 175],
      [50, 172],
    ]),
  },
  {
    region: 'abs',
    paths: pair([
      [99, 108],
      [88, 110],
      [88, 168],
      [99, 176],
    ]),
  },
  {
    region: 'obliques',
    paths: pair([
      [86, 108],
      [76, 104],
      [74, 148],
      [86, 168],
    ]),
  },
  {
    region: 'quads',
    paths: pair([
      [87, 182],
      [73, 172],
      [69, 228],
      [76, 270],
      [90, 270],
      [94, 230],
    ]),
  },
  {
    region: 'adductors',
    paths: pair([
      [99, 190],
      [92, 188],
      [94, 226],
      [99, 228],
    ]),
  },
  {
    region: 'calves',
    paths: pair([
      [73, 288],
      [88, 288],
      [86, 346],
      [77, 346],
      [72, 318],
    ]),
  },
];

export const BACK_REGIONS: RegionShape[] = [
  {
    region: 'traps',
    paths: pair([
      [100, 52],
      [88, 57],
      [77, 65],
      [92, 78],
      [100, 96],
    ]),
  },
  {
    region: 'rearDelts',
    paths: pair([
      [76, 66],
      [64, 70],
      [60, 87],
      [70, 92],
      [78, 79],
    ]),
  },
  {
    region: 'sideDelts',
    paths: pair([
      [63, 69],
      [56, 77],
      [54, 94],
      [60, 88],
    ]),
  },
  {
    region: 'upperBack',
    paths: pair([
      [98, 98],
      [90, 80],
      [78, 84],
      [80, 104],
      [98, 112],
    ]),
  },
  {
    region: 'lats',
    paths: pair([
      [78, 107],
      [73, 110],
      [82, 152],
      [95, 157],
      [97, 130],
    ]),
  },
  {
    region: 'lowerBack',
    paths: pair([
      [99, 134],
      [93, 141],
      [90, 168],
      [99, 172],
    ]),
  },
  {
    region: 'triceps',
    paths: pair([
      [59, 96],
      [70, 99],
      [68, 131],
      [56, 128],
    ]),
  },
  {
    region: 'forearms',
    paths: pair([
      [56, 134],
      [67, 136],
      [61, 175],
      [50, 172],
    ]),
  },
  {
    region: 'glutes',
    paths: pair([
      [99, 177],
      [81, 173],
      [72, 189],
      [77, 213],
      [99, 212],
    ]),
  },
  {
    region: 'hamstrings',
    paths: pair([
      [78, 219],
      [70, 228],
      [72, 272],
      [89, 272],
      [95, 223],
    ]),
  },
  {
    region: 'adductors',
    paths: pair([
      [99, 216],
      [96, 216],
      [95, 248],
      [99, 250],
    ]),
  },
  {
    region: 'calves',
    paths: pair([
      [72, 282],
      [89, 282],
      [88, 340],
      [77, 342],
    ]),
  },
];
