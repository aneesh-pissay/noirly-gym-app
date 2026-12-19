/**
 * Draws a Noirly Gym figure frame as an SVG string (100 × 100 viewBox) for `SvgXml`.
 * Original line art: a rounded stick figure, its far-side limbs dimmed, with simple props.
 */
import { blend, solve, type Limb, type Pose, type Pt, type Skeleton } from './skeleton';

export type Shape =
  | { type: 'line'; a: Pt; b: Pt; w: number }
  | { type: 'poly'; pts: Pt[] }
  | { type: 'rect'; x: number; y: number; w: number; h: number; r?: number };

/** A dumbbell in a hand. `bar` draws it side-on at that angle (0 = horizontal); otherwise end-on. */
export type Db = { at: 'near' | 'far' | 'right' | 'left' | 'feet'; bar?: number };

export type Frame = { pose: Pose; dbs: Db[] };

export type Figure = {
  props: Shape[];
  /** Start, middle, end. A missing middle is blended from the other two. */
  frames: [Frame, Frame | null, Frame];
};

export const FIGURE_COLORS = {
  body: '#ECECEE',
  far: '#7A7A82',
  propFill: '#2C2C31',
  propLine: '#55555D',
  db: '#C4C4CB',
  card: '#1C1C1E',
  floor: '#3A3A40',
};

const f = (n: number) => (Math.round(n * 10) / 10).toString();
const line = (a: Pt, b: Pt, w: number, color: string) =>
  `<line x1="${f(a[0])}" y1="${f(a[1])}" x2="${f(b[0])}" y2="${f(
    b[1],
  )}" stroke="${color}" stroke-width="${w}" stroke-linecap="round"/>`;
const circle = (c: Pt, r: number, color: string) =>
  `<circle cx="${f(c[0])}" cy="${f(c[1])}" r="${r}" fill="${color}"/>`;

function shapeSvg(s: Shape): string {
  const { propFill, propLine } = FIGURE_COLORS;
  switch (s.type) {
    case 'line':
      return line(s.a, s.b, s.w, propLine);
    case 'poly':
      return `<polygon points="${s.pts
        .map(p => `${f(p[0])},${f(p[1])}`)
        .join(
          ' ',
        )}" fill="${propFill}" stroke="${propLine}" stroke-width="1.4" stroke-linejoin="round"/>`;
    case 'rect':
      return `<rect x="${f(s.x)}" y="${f(s.y)}" width="${f(s.w)}" height="${f(s.h)}" rx="${
        s.r ?? 1.5
      }" fill="${propFill}" stroke="${propLine}" stroke-width="1.4"/>`;
  }
}

function arm(l: Limb, color: string) {
  return (
    line(l.root, l.mid, 5.6, color) + line(l.mid, l.end, 4.8, color) + line(l.end, l.tip, 4, color)
  );
}
function leg(l: Limb, color: string) {
  return (
    line(l.root, l.mid, 7, color) + line(l.mid, l.end, 5.6, color) + line(l.end, l.tip, 3.6, color)
  );
}

function dumbbell(at: Pt, bar: number | undefined, color: string) {
  if (bar === undefined) {
    return circle(at, 4.3, color) + circle(at, 1.5, FIGURE_COLORS.card);
  }
  const r = (bar * Math.PI) / 180;
  const u: Pt = [Math.cos(r), Math.sin(r)];
  const p = (k: number): Pt => [at[0] + u[0] * k, at[1] + u[1] * k];
  return (
    line(p(-5.5), p(5.5), 2, color) +
    line(p(-5.6), p(-3.4), 6.5, color) +
    line(p(3.4), p(5.6), 6.5, color)
  );
}

function handOf(sk: Skeleton, at: Db['at']): Limb {
  if (at === 'feet') {
    const l = sk.view === 'side' ? sk.near.leg : sk.right.leg;
    return { ...l, tip: l.end };
  }
  if (sk.view === 'side') {
    return at === 'far' || at === 'left' ? sk.far.arm : sk.near.arm;
  }
  return at === 'left' || at === 'far' ? sk.left.arm : sk.right.arm;
}

function skeletonSvg(sk: Skeleton, dbs: Db[]): string {
  const { body, far, db } = FIGURE_COLORS;
  const dbSvg = (which: Db[], color: string) =>
    which.map(d => dumbbell(handOf(sk, d.at).tip, d.bar, color)).join('');
  if (sk.view === 'side') {
    const nearDbs = dbs.filter(d => d.at === 'near' || d.at === 'right' || d.at === 'feet');
    const farDbs = dbs.filter(d => d.at === 'far' || d.at === 'left');
    return [
      leg(sk.far.leg, far),
      arm(sk.far.arm, far),
      dbSvg(farDbs, far),
      line(sk.hip, sk.shoulder, 9.5, body),
      line(sk.shoulder, sk.neck, 4.5, body),
      circle(sk.head, 5.6, body),
      leg(sk.near.leg, body),
      arm(sk.near.arm, body),
      dbSvg(nearDbs, db),
    ].join('');
  }
  const torso = `<polygon points="${[sk.shoulders[0], sk.shoulders[1], sk.hips[1], sk.hips[0]]
    .map(p => `${f(p[0])},${f(p[1])}`)
    .join(' ')}" fill="${body}" stroke="${body}" stroke-width="4" stroke-linejoin="round"/>`;
  const inner = [
    leg(sk.left.leg, body),
    leg(sk.right.leg, body),
    torso,
    line(sk.chest, sk.head, 4.5, body),
    circle(sk.head, 5.6, body),
    arm(sk.left.arm, body),
    arm(sk.right.arm, body),
    dbSvg(dbs, db),
  ].join('');
  return sk.turn
    ? `<g transform="rotate(${f(sk.turn)} ${f(sk.pivot[0])} ${f(sk.pivot[1])})">${inner}</g>`
    : inner;
}

/** The three solved frames of a figure (start, middle, end). */
export function solveFigure(fig: Figure): Skeleton[] {
  const a = solve(fig.frames[0].pose);
  const c = solve(fig.frames[2].pose);
  const b = fig.frames[1] ? solve(fig.frames[1].pose) : blend(a, c, 0.5);
  return [a, b, c];
}

function limbPoints(l: Limb): Pt[] {
  return [l.root, l.mid, l.end, l.tip];
}

function skeletonPoints(sk: Skeleton): Pt[] {
  if (sk.view === 'side') {
    return [
      sk.head,
      sk.hip,
      sk.shoulder,
      ...[sk.near, sk.far].flatMap(x => [...limbPoints(x.arm), ...limbPoints(x.leg)]),
    ];
  }
  const pts = [
    sk.head,
    ...sk.shoulders,
    ...sk.hips,
    ...[sk.left, sk.right].flatMap(x => [...limbPoints(x.arm), ...limbPoints(x.leg)]),
  ];
  if (!sk.turn) {
    return pts;
  }
  const r = (sk.turn * Math.PI) / 180;
  const [cx, cy] = sk.pivot;
  return pts.map(([x, y]) => [
    cx + (x - cx) * Math.cos(r) - (y - cy) * Math.sin(r),
    cy + (x - cx) * Math.sin(r) + (y - cy) * Math.cos(r),
  ]);
}

function shapePoints(s: Shape): Pt[] {
  switch (s.type) {
    case 'line':
      return [s.a, s.b];
    case 'poly':
      return s.pts;
    case 'rect':
      return [
        [s.x, s.y],
        [s.x + s.w, s.y + s.h],
      ];
  }
}

/** Shrinks a figure toward the floor's centre when a pose would leave the card (arms overhead, lying long). */
export function fitScale(fig: Figure, sks: Skeleton[]): number {
  const pts = [...sks.flatMap(skeletonPoints), ...fig.props.flatMap(shapePoints)];
  const pad = 7; // head radius and dumbbell plates reach past the joints
  let k = 1;
  for (const [x, y] of pts) {
    if (y < 92.5) {
      k = Math.min(k, (92.5 - pad) / (92.5 - y));
    }
    if (Math.abs(x - 50) > 50 - pad) {
      k = Math.min(k, (50 - pad) / Math.abs(x - 50));
    }
  }
  return Math.max(0.6, k);
}

export function renderFigureFrames(fig: Figure): string[] {
  const sks = solveFigure(fig);
  const k = fitScale(fig, sks);
  const props = fig.props.map(shapeSvg).join('');
  const floor = line([4, 92.5], [96, 92.5], 1.2, FIGURE_COLORS.floor);
  const open =
    k < 1
      ? `<g transform="translate(50 92.5) scale(${k.toFixed(3)}) translate(-50 -92.5)">`
      : '<g>';
  return sks.map((sk, i) => {
    const frame = fig.frames[i] ?? fig.frames[0];
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">${floor}${open}${props}${skeletonSvg(
      sk,
      frame.dbs,
    )}</g></svg>`;
  });
}
