/**
 * A tiny 2D skeleton for Noirly Gym's own exercise drawings.
 *
 * Poses are described with a hip position, a torso angle and per-limb angles (or IK targets),
 * then solved into joint positions on a 100 × 100 canvas (y grows downward, floor at y = 92).
 * Side views face right (+x). All art drawn from these poses is original to this app.
 */

export type Pt = [number, number];

export const LEN = {
  torso: 26,
  neck: 4,
  head: 5.5,
  upperArm: 14,
  foreArm: 13,
  hand: 3.5,
  thigh: 17,
  shin: 17,
  foot: 5.5,
};
export const FLOOR = 92;

const rad = (d: number) => (d * Math.PI) / 180;
const add = (a: Pt, b: Pt): Pt => [a[0] + b[0], a[1] + b[1]];
const scale = (a: Pt, k: number): Pt => [a[0] * k, a[1] * k];
const sub = (a: Pt, b: Pt): Pt => [a[0] - b[0], a[1] - b[1]];
const norm = (a: Pt) => Math.hypot(a[0], a[1]);

/** Unit vector for an absolute angle: 0 = straight down, 90 = forward (+x), 180 = up. */
export const dirAbs = (deg: number): Pt => [Math.sin(rad(deg)), Math.cos(rad(deg))];

/**
 * A limb segment angle. `rel` angles are measured in the torso's frame: 0 runs down along the
 * torso toward the hips, 90 points out of the chest, 180 points past the head, -90 out of the
 * back. `abs` angles ignore the torso (0 = straight down, gravity).
 */
export type Angle = { rel: number } | { abs: number };

export type ArmSpec =
  | { upper: Angle; fore: Angle; hand?: number; len?: number; foreLen?: number }
  | { reach: Pt; bend: 1 | -1; hand?: number; len?: number };

export type LegSpec =
  | { ankle: Pt; bend?: 1 | -1; toe?: Pt }
  | { thigh: number; shin: number; toe?: Pt };

export type SidePose = {
  view: 'side';
  hip: Pt;
  /** Torso angle from vertical: 0 upright, 90 leaning fully forward, -90 lying on the back. */
  torso: number;
  /** Head tilt relative to the torso line, degrees (positive = chin toward chest). */
  neck?: number;
  /** Shoulder lift along the torso, for shrugs. */
  shrug?: number;
  /** Shoulder shift out of the chest, for reaching moves. */
  protract?: number;
  near: { arm: ArmSpec; leg: LegSpec };
  far: { arm: ArmSpec; leg: LegSpec };
};

export type FrontArm = { upper: number; fore: number; len?: number };
export type FrontPose = {
  view: 'front';
  hipY: number;
  /** Sideways lean of the torso, degrees (positive leans to the viewer's right). */
  lean?: number;
  seated?: boolean;
  /** Arms: angle 0 = hanging, 90 = straight out to the side, 180 = overhead; negative crosses. */
  right: FrontArm;
  left: FrontArm;
  /** Half the distance between the ankles. */
  stance?: number;
  /** Bent forward at the hips, seen from the front: the torso looks short and the head drops. */
  bent?: boolean;
  /** Turn the whole figure (degrees, clockwise) around `pivot`, e.g. to lie on one side. */
  turn?: number;
  pivot?: Pt;
};

export type Pose = SidePose | FrontPose;

export type Limb = { root: Pt; mid: Pt; end: Pt; tip: Pt };

export type SideSkeleton = {
  view: 'side';
  hip: Pt;
  shoulder: Pt;
  neck: Pt;
  head: Pt;
  near: { arm: Limb; leg: Limb };
  far: { arm: Limb; leg: Limb };
};

export type FrontSkeleton = {
  view: 'front';
  pelvis: Pt;
  chest: Pt;
  head: Pt;
  shoulders: [Pt, Pt];
  hips: [Pt, Pt];
  right: { arm: Limb; leg: Limb };
  left: { arm: Limb; leg: Limb };
  seated: boolean;
  turn: number;
  pivot: Pt;
};

export type Skeleton = SideSkeleton | FrontSkeleton;

/** Two-bone IK: the middle joint for a chain from `root` to `target`. */
function ik(root: Pt, target: Pt, l1: number, l2: number, bend: 1 | -1): Pt {
  const v = sub(target, root);
  const d = Math.min(Math.max(norm(v), 0.01), l1 + l2 - 0.01);
  const u = scale(v, 1 / (norm(v) || 1));
  const a = Math.acos(Math.min(1, Math.max(-1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d))));
  // Rotate u by ±a.
  const s = Math.sin(a) * bend;
  const c = Math.cos(a);
  const r: Pt = [u[0] * c - u[1] * s, u[0] * s + u[1] * c];
  return add(root, scale(r, l1));
}

export function solveSide(p: SidePose): SideSkeleton {
  const t = rad(p.torso);
  const up: Pt = [Math.sin(t), -Math.cos(t)];
  const down = scale(up, -1);
  const front: Pt = [Math.cos(t), Math.sin(t)];
  const shoulder = add(
    add(p.hip, scale(up, LEN.torso + (p.shrug ?? 0))),
    scale(front, p.protract ?? 0),
  );
  const n = rad(p.neck ?? 0);
  const headDir: Pt = [
    up[0] * Math.cos(n) + front[0] * Math.sin(n),
    up[1] * Math.cos(n) + front[1] * Math.sin(n),
  ];
  const neck = add(shoulder, scale(headDir, LEN.neck));
  const head = add(neck, scale(headDir, LEN.head));

  const angleDir = (a: Angle): Pt => {
    if ('abs' in a) {
      return dirAbs(a.abs);
    }
    const r = rad(a.rel);
    return [
      down[0] * Math.cos(r) + front[0] * Math.sin(r),
      down[1] * Math.cos(r) + front[1] * Math.sin(r),
    ];
  };

  const arm = (spec: ArmSpec): Limb => {
    let elbow: Pt;
    let wrist: Pt;
    if ('reach' in spec) {
      elbow = ik(shoulder, spec.reach, LEN.upperArm, LEN.foreArm, spec.bend);
      const fd = sub(spec.reach, elbow);
      wrist = add(elbow, scale(fd, LEN.foreArm / (norm(fd) || 1)));
    } else {
      // `len` foreshortens an arm that swings toward or away from the viewer.
      const k = spec.len ?? 1;
      elbow = add(shoulder, scale(angleDir(spec.upper), LEN.upperArm * k));
      wrist = add(elbow, scale(angleDir(spec.fore), LEN.foreArm * (spec.foreLen ?? k)));
    }
    const fd = sub(wrist, elbow);
    const fu = scale(fd, 1 / (norm(fd) || 1));
    const h = rad(spec.hand ?? 0);
    const hd: Pt = [
      fu[0] * Math.cos(h) - fu[1] * Math.sin(h),
      fu[0] * Math.sin(h) + fu[1] * Math.cos(h),
    ];
    return { root: shoulder, mid: elbow, end: wrist, tip: add(wrist, scale(hd, LEN.hand)) };
  };

  const leg = (spec: LegSpec): Limb => {
    let knee: Pt;
    let ankle: Pt;
    if ('ankle' in spec) {
      ankle = spec.ankle;
      knee = ik(p.hip, ankle, LEN.thigh, LEN.shin, spec.bend ?? -1);
      const sd = sub(ankle, knee);
      ankle = add(knee, scale(sd, LEN.shin / (norm(sd) || 1)));
    } else {
      knee = add(p.hip, scale(dirAbs(spec.thigh), LEN.thigh));
      ankle = add(knee, scale(dirAbs(spec.shin), LEN.shin));
    }
    let toe: Pt;
    if (spec.toe) {
      toe = spec.toe;
    } else {
      // Foot points forward, square to the shin.
      const sd = sub(ankle, knee);
      const su = scale(sd, 1 / (norm(sd) || 1));
      toe = add(ankle, scale([-su[1], su[0]], -LEN.foot));
      if (toe[0] < ankle[0]) {
        toe = add(ankle, scale([-su[1], su[0]], LEN.foot));
      }
    }
    return { root: p.hip, mid: knee, end: ankle, tip: toe };
  };

  return {
    view: 'side',
    hip: p.hip,
    shoulder,
    neck,
    head,
    near: { arm: arm(p.near.arm), leg: leg(p.near.leg) },
    far: { arm: arm(p.far.arm), leg: leg(p.far.leg) },
  };
}

export function solveFront(p: FrontPose): FrontSkeleton {
  const cx = 50;
  const lean = rad(p.lean ?? 0);
  const pelvis: Pt = [cx, p.hipY];
  const up: Pt = [Math.sin(lean), -Math.cos(lean)];
  const side: Pt = [Math.cos(lean), Math.sin(lean)];
  const chest = add(pelvis, scale(up, p.bent ? 12 : LEN.torso));
  const head = p.bent ? add(chest, scale(up, -1)) : add(chest, scale(up, LEN.neck + LEN.head));
  const shoulders: [Pt, Pt] = [add(chest, scale(side, 8)), add(chest, scale(side, -8))];
  const hips: [Pt, Pt] = [add(pelvis, [4.5, 0]), add(pelvis, [-4.5, 0])];

  const arm = (s: Pt, a: FrontArm, sign: 1 | -1): Limb => {
    const ud: Pt = [Math.sin(rad(a.upper)) * sign, Math.cos(rad(a.upper))];
    const fd: Pt = [Math.sin(rad(a.fore)) * sign, Math.cos(rad(a.fore))];
    const k = a.len ?? 1;
    const elbow = add(s, scale(ud, LEN.upperArm * k));
    const wrist = add(elbow, scale(fd, LEN.foreArm * k));
    return { root: s, mid: elbow, end: wrist, tip: add(wrist, scale(fd, LEN.hand)) };
  };
  const stance = p.stance ?? 6;
  const leg = (h: Pt, sign: 1 | -1): Limb => {
    if (p.seated) {
      const knee = add(h, [sign * 6, 4]);
      const ankle: Pt = [h[0] + sign * 7, FLOOR - 3];
      return { root: h, mid: knee, end: ankle, tip: add(ankle, [sign * 2, 1]) };
    }
    const ankle: Pt = [cx + sign * stance, FLOOR - 3];
    // Knees track out a little when the hips drop.
    const half = norm(sub(ankle, h)) / 2;
    const out = Math.sqrt(Math.max(0, LEN.thigh * LEN.thigh - half * half));
    const knee: Pt = [(h[0] + ankle[0]) / 2 + sign * out, (h[1] + ankle[1]) / 2];
    return { root: h, mid: knee, end: ankle, tip: add(ankle, [sign * 3, 2]) };
  };
  return {
    view: 'front',
    pelvis,
    chest,
    head,
    shoulders,
    hips,
    right: { arm: arm(shoulders[0], p.right, 1), leg: leg(hips[0], 1) },
    left: { arm: arm(shoulders[1], p.left, -1), leg: leg(hips[1], -1) },
    seated: !!p.seated,
    turn: p.turn ?? 0,
    pivot: p.pivot ?? [50, 56],
  };
}

export const solve = (p: Pose): Skeleton => (p.view === 'side' ? solveSide(p) : solveFront(p));

const lerpPt = (a: Pt, b: Pt, k: number): Pt => [
  a[0] + (b[0] - a[0]) * k,
  a[1] + (b[1] - a[1]) * k,
];
const lerpLimb = (a: Limb, b: Limb, k: number): Limb => ({
  root: lerpPt(a.root, b.root, k),
  mid: lerpPt(a.mid, b.mid, k),
  end: lerpPt(a.end, b.end, k),
  tip: lerpPt(a.tip, b.tip, k),
});

/** Joint-wise blend of two solved skeletons of the same view. */
export function blend(a: Skeleton, b: Skeleton, k: number): Skeleton {
  if (a.view === 'side' && b.view === 'side') {
    return {
      view: 'side',
      hip: lerpPt(a.hip, b.hip, k),
      shoulder: lerpPt(a.shoulder, b.shoulder, k),
      neck: lerpPt(a.neck, b.neck, k),
      head: lerpPt(a.head, b.head, k),
      near: { arm: lerpLimb(a.near.arm, b.near.arm, k), leg: lerpLimb(a.near.leg, b.near.leg, k) },
      far: { arm: lerpLimb(a.far.arm, b.far.arm, k), leg: lerpLimb(a.far.leg, b.far.leg, k) },
    };
  }
  if (a.view === 'front' && b.view === 'front') {
    return {
      ...a,
      turn: a.turn + (b.turn - a.turn) * k,
      pelvis: lerpPt(a.pelvis, b.pelvis, k),
      chest: lerpPt(a.chest, b.chest, k),
      head: lerpPt(a.head, b.head, k),
      shoulders: [
        lerpPt(a.shoulders[0], b.shoulders[0], k),
        lerpPt(a.shoulders[1], b.shoulders[1], k),
      ],
      hips: [lerpPt(a.hips[0], b.hips[0], k), lerpPt(a.hips[1], b.hips[1], k)],
      right: {
        arm: lerpLimb(a.right.arm, b.right.arm, k),
        leg: lerpLimb(a.right.leg, b.right.leg, k),
      },
      left: { arm: lerpLimb(a.left.arm, b.left.arm, k), leg: lerpLimb(a.left.leg, b.left.leg, k) },
    };
  }
  return k < 0.5 ? a : b;
}
