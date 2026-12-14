/**
 * Turns a movement plan into a three-frame figure: the start, the middle and the end of one rep.
 * Every pose here is hand-tuned for Noirly Gym; nothing is traced from other apps.
 */
import type { Arms, Plan, Position } from './plan';
import type { ArmSpec, FrontArm, FrontPose, LegSpec, Pt, SidePose } from './skeleton';
import { solveSide } from './skeleton';
import type { Db, Figure, Frame, Shape } from './render';

type Body = Omit<SidePose, 'view' | 'near' | 'far'> & { nearLeg: LegSpec; farLeg: LegSpec };
type ArmPair = { near: ArmSpec; far: ArmSpec };
type Base = { body: Body; props: Shape[]; rest: ArmSpec };

/** Arm segment angles measured from straight down (0), forward (90) and straight up (180). */
const A = (
  upper: number,
  fore: number,
  extra: Partial<{ hand: number; len: number; foreLen: number }> = {},
): ArmSpec => ({
  upper: { abs: upper },
  fore: { abs: fore },
  ...extra,
});
/** Arm angles measured in the torso's frame (0 runs toward the hips, 90 out of the chest). */
const R = (
  upper: number,
  fore: number,
  extra: Partial<{ hand: number; len: number }> = {},
): ArmSpec => ({
  upper: { rel: upper },
  fore: { rel: fore },
  ...extra,
});

// ---------- props ----------

const benchLegs = (x1: number, x2: number, top: number): Shape[] => [
  { type: 'line', a: [x1, top], b: [x1, 91], w: 2.4 },
  { type: 'line', a: [x2, top], b: [x2, 91], w: 2.4 },
];
const flatBench = (x: number, w: number, top: number): Shape[] => [
  ...benchLegs(x + 5, x + w - 5, top + 4),
  { type: 'rect', x, y: top, w, h: 4.5 },
];
const seatBox = (x: number, w: number, top: number): Shape[] => flatBench(x, w, top);
const mat = (x1: number, x2: number): Shape[] => [
  { type: 'rect', x: x1, y: 89.5, w: x2 - x1, h: 2.5, r: 1 },
];
/** A pad that follows a line from `a` to `b`, `off` units to one side, `t` thick. */
function pad(a: Pt, b: Pt, side: Pt, off: number, t: number): Shape {
  const s = (p: Pt, k: number): Pt => [p[0] + side[0] * k, p[1] + side[1] * k];
  return { type: 'poly', pts: [s(a, off), s(b, off), s(b, off + t), s(a, off + t)] };
}
const sideOf = (deg: number, dir: 'front' | 'back'): Pt => {
  const r = (deg * Math.PI) / 180;
  const front: Pt = [Math.cos(r), Math.sin(r)];
  return dir === 'front' ? front : [-front[0], -front[1]];
};
const upOf = (deg: number): Pt => {
  const r = (deg * Math.PI) / 180;
  return [Math.sin(r), -Math.cos(r)];
};
const along = (p: Pt, d: Pt, k: number): Pt => [p[0] + d[0] * k, p[1] + d[1] * k];

// ---------- body positions ----------

function standing(): Base {
  return {
    body: { hip: [46, 54.5], torso: 1, nearLeg: { ankle: [47, 88] }, farLeg: { ankle: [44, 88] } },
    props: [],
    rest: A(-3, -3),
  };
}

function seated(backrest: boolean): Base {
  const props = seatBox(26, 30, 73.5);
  if (backrest) {
    props.push({ type: 'rect', x: 24, y: 36, w: 5, h: 38, r: 2 });
  }
  return {
    body: {
      hip: [40, 70],
      torso: 0,
      nearLeg: { thigh: 86, shin: 2 },
      farLeg: { thigh: 82, shin: -3 },
    },
    props,
    rest: A(10, 70),
  };
}

function flat(): Base {
  return {
    body: { hip: [62, 64], torso: -90, nearLeg: { ankle: [80, 88] }, farLeg: { ankle: [76, 88] } },
    props: flatBench(18, 52, 68.5),
    rest: R(4, 4),
  };
}

function incline(): Base {
  const hip: Pt = [60, 70];
  const t = -48;
  const back = sideOf(t, 'back');
  const up = upOf(t);
  return {
    body: { hip, torso: t, nearLeg: { ankle: [80, 88] }, farLeg: { ankle: [76, 88] } },
    props: [
      ...benchLegs(52, 70, 78),
      { type: 'line', a: along(hip, up, 18), b: [44, 91], w: 2.4 },
      { type: 'rect', x: 50, y: 74, w: 22, h: 4.5 },
      pad(along(hip, up, -2), along(hip, up, 36), back, 4.5, 4.5),
    ],
    rest: R(4, 4),
  };
}

function decline(): Base {
  const hip: Pt = [62, 60];
  const t = -112;
  const back = sideOf(t, 'back');
  const up = upOf(t);
  return {
    body: {
      hip,
      torso: t,
      nearLeg: { ankle: [84, 70], toe: [88, 67] },
      farLeg: { ankle: [82, 72], toe: [86, 69] },
    },
    props: [
      pad(along(hip, up, -10), along(hip, up, 36), back, 4.5, 4.5),
      { type: 'line', a: along(hip, up, 6), b: [56, 91], w: 2.4 },
      { type: 'line', a: along(hip, up, 30), b: [36, 91], w: 2.4 },
      { type: 'line', a: [78, 76], b: [72, 91], w: 2.4 },
      { type: 'rect', x: 78, y: 72, w: 10, h: 5, r: 2.5 },
    ],
    rest: R(4, 4),
  };
}

function floorSupine(): Base {
  return {
    body: { hip: [62, 85], torso: -90, nearLeg: { ankle: [80, 88] }, farLeg: { ankle: [76, 88] } },
    props: mat(14, 86),
    rest: R(4, 4),
  };
}

function proneIncline(): Base {
  const hip: Pt = [40, 62];
  const t = 48;
  const front = sideOf(t, 'front');
  const up = upOf(t);
  return {
    body: { hip, torso: t, nearLeg: { ankle: [25, 88] }, farLeg: { ankle: [22, 88] } },
    props: [
      pad(along(hip, up, -4), along(hip, up, 26), front, 4.8, 7),
      { type: 'line', a: along(along(hip, up, 10), front, 9), b: [56, 91], w: 2.4 },
      { type: 'line', a: along(along(hip, up, -2), front, 9), b: [46, 91], w: 2.4 },
    ],
    rest: A(0, 0),
  };
}

function proneFlat(): Base {
  return {
    body: {
      hip: [44, 58],
      torso: 90,
      neck: -20,
      nearLeg: { thigh: -90, shin: -90, toe: [8, 62] },
      farLeg: { thigh: -92, shin: -92, toe: [8, 61] },
    },
    props: flatBench(16, 56, 62.5),
    rest: A(0, 0),
  };
}

function bentOver(lean = 72): Base {
  return {
    body: {
      hip: [38, 56],
      torso: lean,
      neck: -25,
      nearLeg: { ankle: [47, 88] },
      farLeg: { ankle: [43, 88] },
    },
    props: [],
    rest: A(0, 0),
  };
}

function seatedBent(lean = 58): Base {
  const b = seated(false);
  return { ...b, body: { ...b.body, hip: [36, 70], torso: lean, neck: -20 }, rest: A(0, 0) };
}

function kneeling(): Base {
  return {
    body: {
      hip: [32, 68],
      torso: 44,
      neck: -15,
      nearLeg: { thigh: 2, shin: -90, toe: [10, 89] },
      farLeg: { thigh: -2, shin: -92, toe: [9, 89] },
    },
    props: [...benchLegs(52, 66, 69), { type: 'rect', x: 46, y: 64.5, w: 24, h: 4.5 }],
    rest: A(30, 90),
  };
}

function preacherBase(standing_: boolean): Base {
  const b = standing_ ? standing() : seated(false);
  const body: Body = { ...b.body, torso: standing_ ? 12 : 8 };
  // The pad sits under the upper arm, which rests on it at 45°.
  const sk = solveSide({
    view: 'side',
    ...body,
    near: { arm: A(45, 45), leg: body.nearLeg },
    far: { arm: A(45, 45), leg: body.farLeg },
  });
  const s = sk.shoulder;
  const e = sk.near.arm.mid;
  const d: Pt = [(e[0] - s[0]) / 14, (e[1] - s[1]) / 14];
  const under: Pt = [d[1], -d[0]];
  const below: Pt = under[1] > 0 ? under : [-under[0], -under[1]];
  return {
    body,
    props: [
      ...b.props,
      { type: 'line', a: along(along(s, d, 6), below, 8), b: [s[0] + 4, 91], w: 2.6 },
      pad(along(s, d, 2), along(e, d, 2), below, 3.2, 6.5),
    ],
    rest: A(45, 45),
  };
}

function baseFor(pos: Position, backrest = false): Base {
  switch (pos) {
    case 'seated':
      return seated(backrest);
    case 'flat':
      return flat();
    case 'incline':
      return incline();
    case 'decline':
      return decline();
    case 'floor':
      return floorSupine();
    case 'proneIncline':
      return proneIncline();
    case 'proneFlat':
      return proneFlat();
    case 'proneFloor': {
      const b = proneFlat();
      return { ...b, body: { ...b.body, hip: [44, 84] }, props: mat(6, 92) };
    }
    case 'bentOver':
      return bentOver();
    case 'seatedBent':
      return seatedBent();
    case 'kneeling':
      return kneeling();
    case 'preacher':
      return preacherBase(false);
    case 'standingPreacher':
      return preacherBase(true);
    case 'stork': {
      const b = standing();
      return { ...b, body: { ...b.body, farLeg: { thigh: 40, shin: -30 } } };
    }
    case 'supported': {
      const b = bentOver(70);
      return {
        ...b,
        body: {
          ...b.body,
          nearLeg: { ankle: [46, 88] },
          farLeg: { thigh: 90, shin: 0, toe: [60, 70] },
          hip: [36, 56],
        },
        props: flatBench(42, 44, 70),
        rest: { reach: [72, 66], bend: 1 },
      };
    }
    default:
      return standing();
  }
}

// ---------- arm moves ----------

type Move = { start: ArmSpec; end: ArmSpec; mid?: ArmSpec };

function curlMove(pos: Position, plan: Plan): Move {
  switch (pos) {
    case 'incline':
      return { start: A(-6, -4), end: A(-6, 138) };
    case 'proneIncline':
      return { start: A(0, 0), end: A(8, 150) };
    case 'preacher':
    case 'standingPreacher':
      return { start: A(45, 42), end: A(45, 165) };
    case 'flat':
      return { start: A(0, 0, { len: 0.8 }), end: A(0, -150, { len: 0.8 }) };
    case 'seatedBent':
    case 'bentOver':
      return { start: A(-4, 0), end: A(-4, 150) };
    default:
      if (plan.combo === 'press') {
        return { start: A(2, 2), mid: A(10, 150), end: A(178, 178) };
      }
      return { start: A(2, 4), end: A(12, 150) };
  }
}

function armMove(plan: Plan, pos: Position): Move {
  switch (plan.pattern) {
    case 'curl':
      return curlMove(pos, plan);
    case 'kickback':
      return pos === 'seatedBent'
        ? { start: A(-60, 2), end: A(-62, -64) }
        : { start: A(-78, 2), end: A(-82, -84) };
    case 'overheadExtension':
      return { start: A(162, -45), end: A(172, 176) };
    case 'lyingExtension':
      return { start: A(172, -108), end: A(176, 178) };
    case 'tatePress':
      return { start: A(160, 30, { len: 0.8 }), end: A(178, 178) };
    case 'pullover':
      return plan.variant === 'bentArm'
        ? { start: A(176, -175), end: A(-98, -150) }
        : { start: A(178, 178), end: A(-96, -94) };
    case 'aroundWorld':
      return { start: A(88, 88), mid: A(0, 0, { len: 0.25 }), end: A(-88, -88) };
    case 'overheadPress':
    case 'pushPress':
      return { start: A(40, 176), end: A(178, 178) };
    case 'cubanPress':
      return {
        start: A(2, 2),
        mid: A(82, 0, { len: 0.6 }),
        end: A(82, 176, { len: 0.6, foreLen: 1 }),
      };
    case 'chestPress':
      return pos === 'floor'
        ? { start: A(15, 180, { len: 0.4, foreLen: 1 }), end: A(180, 180) }
        : { start: A(18, 180, { len: 0.6, foreLen: 1 }), end: A(180, 180) };
    case 'fly':
      return { start: A(180, 178), end: A(6, 30, { len: 0.38 }) };
    case 'row':
      if (pos === 'proneFlat') {
        return {
          start: A(0, 0),
          end: A(-165, -4, { len: plan.variant === 'wide' ? 0.8 : 1, foreLen: 1 }),
        };
      }
      return plan.variant === 'wide'
        ? { start: A(0, 0), end: A(-75, 0, { len: 0.8, foreLen: 1 }) }
        : { start: A(0, 0), end: A(-102, -8) };
    case 'frontRaise':
      if (pos === 'incline') {
        return { start: A(0, 2), end: A(172, 174) };
      }
      return plan.variant === 'overhead'
        ? { start: A(2, 4), end: A(168, 170) }
        : { start: A(2, 4), end: A(88, 90) };
    case 'lateralToFront':
      return { start: A(2, 3), mid: A(88, 88, { len: 0.25 }), end: A(88, 90) };
    case 'ironCross':
      return { start: A(2, 3), mid: A(88, 90), end: A(88, 88, { len: 0.25 }) };
    case 'shoulderRaise':
      return { start: A(174, 174), end: A(176, 176) };
    case 'shrug':
      return plan.variant === 'retract'
        ? { start: A(0, 0), end: A(-14, -8) }
        : { start: A(0, 0), end: A(0, 0) };
    case 'forearmRotation':
      return pos === 'seated'
        ? { start: A(14, 90), end: A(14, 90) }
        : { start: R(-4, 90), end: R(-4, 90) };
    case 'wristCurl': {
      if (pos === 'kneeling') {
        return { start: A(22, 90, { hand: 55 }), end: A(22, 90, { hand: -45 }) };
      }
      return { start: A(12, 90, { hand: 55 }), end: A(12, 90, { hand: -45 }) };
    }
    default:
      return { start: A(2, 2), end: A(2, 2) };
  }
}

function pairs(
  arms: Arms,
  m: Move,
  rest: ArmSpec,
): { start: ArmPair; mid?: ArmPair; end: ArmPair } {
  switch (arms) {
    case 'one':
      return {
        start: { near: m.start, far: rest },
        mid: m.mid ? { near: m.mid, far: rest } : undefined,
        end: { near: m.end, far: rest },
      };
    case 'alt':
      return {
        start: { near: m.start, far: m.end },
        mid: m.mid ? { near: m.mid, far: m.mid } : undefined,
        end: { near: m.end, far: m.start },
      };
    default:
      return {
        start: { near: m.start, far: m.start },
        mid: m.mid ? { near: m.mid, far: m.mid } : undefined,
        end: { near: m.end, far: m.end },
      };
  }
}

function dbsFor(arms: Arms): Db[] {
  return arms === 'one' || arms === 'twoHands' ? [{ at: 'near' }] : [{ at: 'near' }, { at: 'far' }];
}

const side = (body: Body, arms: ArmPair, extra: Partial<SidePose> = {}): SidePose => ({
  view: 'side',
  hip: body.hip,
  torso: body.torso,
  neck: body.neck,
  shrug: body.shrug,
  protract: body.protract,
  near: { arm: arms.near, leg: body.nearLeg },
  far: { arm: arms.far, leg: body.farLeg },
  ...extra,
});

function armFigure(plan: Plan): Figure {
  const pos = plan.position;
  let base = baseFor(
    pos,
    ['overheadPress', 'curl', 'frontRaise', 'overheadExtension'].includes(plan.pattern),
  );
  if (plan.pattern === 'kickback' && pos === 'stork') {
    const b = bentOver(62);
    base = { ...b, body: { ...b.body, farLeg: { thigh: -20, shin: -60 } } };
  }
  const move = armMove(plan, pos);
  const p = pairs(plan.arms, move, base.rest);
  let dbs = dbsFor(plan.arms);
  let startBody = base.body;
  let endBody = base.body;
  if (plan.pattern === 'shrug') {
    endBody = { ...base.body, shrug: plan.variant === 'retract' ? 0 : 5 };
  }
  if (plan.pattern === 'shoulderRaise') {
    endBody = { ...base.body, protract: 3.5 };
  }
  if (plan.pattern === 'forearmRotation') {
    const turn = plan.variant === 'supinate' ? -1 : 1;
    const bar = pos === 'seated' ? 90 : 0;
    return {
      props: base.props,
      frames: [
        {
          pose: side(base.body, p.start),
          dbs: [{ at: 'near', bar }, ...(plan.arms === 'one' ? [] : [{ at: 'far' as const, bar }])],
        },
        null,
        {
          pose: side(base.body, p.end),
          dbs: [
            { at: 'near', bar: bar + 80 * turn },
            ...(plan.arms === 'one' ? [] : [{ at: 'far' as const, bar: bar + 80 * turn }]),
          ],
        },
      ],
    };
  }
  if (plan.pattern === 'pushPress') {
    startBody = {
      ...base.body,
      hip: [45, 61],
      nearLeg: base.body.nearLeg,
      farLeg: base.body.farLeg,
    };
  }
  if (plan.pattern === 'curl' && pos === 'standing' && plan.variant === 'crossBody') {
    dbs = dbs.map(d => ({ ...d, bar: 90 }));
  }
  const mid: Frame | null = p.mid ? { pose: side(base.body, p.mid), dbs } : null;
  return {
    props: base.props,
    frames: [{ pose: side(startBody, p.start), dbs }, mid, { pose: side(endBody, p.end), dbs }],
  };
}

// ---------- front views ----------

const F = (upper: number, fore: number, len?: number): FrontArm => ({ upper, fore, len });

function frontPose(
  hipY: number,
  right: FrontArm,
  left: FrontArm,
  extra: Partial<FrontPose> = {},
): FrontPose {
  return { view: 'front', hipY, right, left, ...extra };
}

function frontFigure(plan: Plan): Figure | null {
  const one = plan.arms === 'one';
  const alt = plan.arms === 'alt';
  const seatedPos = plan.position === 'seated';
  const hipY = seatedPos ? 70 : 54.5;
  const seatProps: Shape[] = seatedPos
    ? [...benchLegs(39, 61, 78), { type: 'rect', x: 34, y: 73.5, w: 32, h: 4.5 }]
    : [];
  const both: Db[] = [{ at: 'right' }, { at: 'left' }];
  const make = (a: FrontArm, b: FrontArm, extra: Partial<FrontPose> = {}) => ({
    start: a,
    end: b,
    extra,
  });
  const pose = (r: FrontArm, l: FrontArm, extra: Partial<FrontPose> = {}) =>
    frontPose(hipY, r, l, { seated: seatedPos, ...extra });

  const twoArm = (
    m: { start: FrontArm; end: FrontArm; extra: Partial<FrontPose> },
    props: Shape[],
    restL = F(3, 3),
  ): Figure => {
    const dbs: Db[] = one ? [{ at: 'right' }] : both;
    return {
      props,
      frames: [
        { pose: pose(m.start, one ? restL : m.start, m.extra), dbs },
        null,
        { pose: pose(m.end, one ? restL : alt ? m.start : m.end, m.extra), dbs },
      ],
    };
  };

  switch (plan.pattern) {
    case 'lateralRaise': {
      if (plan.position === 'sideLying') {
        const extra: Partial<FrontPose> = { turn: 90, pivot: [50, 60], stance: 3 };
        const rightArm = F(180, 180);
        return {
          props: flatBench(12, 76, 67.5),
          frames: [
            { pose: frontPose(54.5, rightArm, F(8, 8), extra), dbs: [{ at: 'left' }] },
            null,
            { pose: frontPose(54.5, rightArm, F(86, 86), extra), dbs: [{ at: 'left' }] },
          ],
        };
      }
      const m =
        plan.variant === 'partial'
          ? make(F(62, 64), F(100, 102))
          : make(F(6, 6), F(86, plan.variant === 'bentArm' ? 80 : 88));
      if (plan.position === 'supported') {
        const extra: Partial<FrontPose> = { lean: -8 };
        return {
          props: [{ type: 'rect', x: 14, y: 30, w: 4, h: 62, r: 2 }],
          frames: [
            { pose: frontPose(54.5, m.start, F(52, 60), extra), dbs: [{ at: 'right' }] },
            null,
            { pose: frontPose(54.5, m.end, F(52, 60), extra), dbs: [{ at: 'right' }] },
          ],
        };
      }
      return twoArm(m, seatProps);
    }
    case 'rearRaise': {
      const endAngle = plan.variant === 'y' ? 135 : plan.variant === 't' ? 90 : 84;
      const foreEnd = plan.variant === 'rotate' ? 140 : endAngle;
      const extra: Partial<FrontPose> = { bent: true, stance: 9 };
      let props: Shape[] = [];
      let hy = 54.5;
      if (plan.position === 'seatedBent') {
        extra.seated = true;
        hy = 70;
        props = seatProps.length
          ? seatProps
          : [...benchLegs(39, 61, 78), { type: 'rect', x: 34, y: 73.5, w: 32, h: 4.5 }];
      } else if (plan.position === 'proneIncline') {
        props = [{ type: 'rect', x: 40, y: 34, w: 20, h: 32, r: 3 }, ...benchLegs(44, 56, 66)];
      } else if (plan.position === 'proneFlat' || plan.position === 'proneFloor') {
        props =
          plan.position === 'proneFloor'
            ? mat(14, 86)
            : [...benchLegs(38, 62, 62), { type: 'rect', x: 32, y: 57, w: 36, h: 5 }];
      } else if (plan.position === 'bentOver' && one) {
        props = flatBench(4, 34, 66);
      }
      const restL = one ? F(40, 30) : F(4, 4);
      const dbs: Db[] = one ? [{ at: 'right' }] : both;
      return {
        props,
        frames: [
          { pose: frontPose(hy, F(4, 4), one ? restL : F(4, 4), extra), dbs },
          null,
          {
            pose: frontPose(hy, F(endAngle, foreEnd), one ? restL : F(endAngle, foreEnd), extra),
            dbs,
          },
        ],
      };
    }
    case 'highCurl':
      return twoArm(make(F(88, 88), F(90, 172)), seatProps);
    case 'uprightRow':
      return twoArm(make(F(-8, -10), F(100, -104)), seatProps);
    case 'sidePress': {
      return {
        props: [],
        frames: [
          { pose: frontPose(54.5, F(96, 176), F(176, 178), { lean: -8 }), dbs: both },
          null,
          { pose: frontPose(54.5, F(176, 178), F(96, 176), { lean: 8 }), dbs: both },
        ],
      };
    }
    case 'externalRotation': {
      if (plan.position === 'sideLying') {
        const extra: Partial<FrontPose> = { turn: 90, pivot: [50, 60], stance: 3 };
        return {
          props: flatBench(12, 76, 67.5),
          frames: [
            { pose: frontPose(54.5, F(180, 180), F(4, -60), extra), dbs: [{ at: 'left' }] },
            null,
            { pose: frontPose(54.5, F(180, 180), F(4, 70), extra), dbs: [{ at: 'left' }] },
          ],
        };
      }
      return twoArm(make(F(90, 96), F(90, 176)), seatProps);
    }
    case 'aroundWorld':
      if (plan.position !== 'standing') {
        return null;
      }
      return {
        props: [],
        frames: [
          { pose: frontPose(54.5, F(14, 16), F(14, 16)), dbs: both },
          { pose: frontPose(54.5, F(92, 92), F(92, 92)), dbs: both },
          { pose: frontPose(54.5, F(168, 170), F(168, 170)), dbs: both },
        ],
      };
    case 'spellCaster':
      return {
        props: [],
        frames: [
          { pose: frontPose(54.5, F(18, 14), F(-28, -24), { lean: 4 }), dbs: both },
          null,
          { pose: frontPose(54.5, F(-118, -124), F(128, 134), { lean: -6 }), dbs: both },
        ],
      };
    case 'sideBend':
      return {
        props: [],
        frames: [
          { pose: frontPose(54.5, F(4, 4), F(-40, 40), { lean: 0 }), dbs: [{ at: 'right' }] },
          null,
          { pose: frontPose(54.5, F(-10, -10), F(-40, 40), { lean: 16 }), dbs: [{ at: 'right' }] },
        ],
      };
    default:
      return null;
  }
}

// ---------- leg and whole-body moves ----------

const STAND = (): Body => standing().body;
const hang = A(0, 0);
const both = (a: ArmSpec, b: ArmSpec = a): ArmPair => ({ near: a, far: b });

function plankFrames(top: boolean, deep: boolean, close: boolean): SidePose {
  const ankle: Pt = [14, 86];
  const lift = top ? 30 : deep ? 9 : 13;
  const rad = (lift * Math.PI) / 180;
  const u: Pt = [Math.cos(rad), -Math.sin(rad)];
  const hip = along(ankle, u, 34);
  const torso = 90 - lift;
  const hand: Pt = close ? [66, 83.5] : [70, 83.5];
  return {
    view: 'side',
    hip,
    torso,
    neck: -10,
    near: { arm: { reach: hand, bend: 1 }, leg: { ankle, toe: [18, 91] } },
    far: {
      arm: { reach: [hand[0] - 2, hand[1]], bend: 1 },
      leg: { ankle: [ankle[0] - 2, ankle[1]], toe: [16, 91] },
    },
  };
}

function legFigure(plan: Plan): Figure | null {
  const dbs2: Db[] = [{ at: 'near' }, { at: 'far' }];
  const dbs1: Db[] = [{ at: 'near' }];
  const s = STAND();
  const pose = (body: Body, arms: ArmPair, extra: Partial<SidePose> = {}) =>
    side(body, arms, extra);
  const comboArms = (start: ArmPair, end: ArmPair): [ArmPair, ArmPair] => {
    switch (plan.combo) {
      case 'curl':
        return [both(A(2, 4)), both(A(12, 150))];
      case 'extension':
        return [both(A(162, -45)), both(A(172, 176))];
      case 'bowl':
        return [both(A(-30, -28)), both(A(60, 150))];
      default:
        return [start, end];
    }
  };

  switch (plan.pattern) {
    case 'squat': {
      const bottom: Body = { ...s, hip: [36, 73], torso: 38 };
      let props: Shape[] = [];
      let startBody = s;
      let endBody = bottom;
      if (plan.variant === 'toBench') {
        props = seatBox(14, 24, 74);
        endBody = { ...bottom, hip: [34, 70], torso: 30 };
      } else if (plan.variant === 'singleLeg') {
        startBody = { ...s, farLeg: { thigh: 40, shin: 40 } };
        endBody = { ...bottom, farLeg: { thigh: 82, shin: 86 } };
      }
      if (plan.variant === 'goblet') {
        const hold = both(A(20, 160), A(20, 160));
        return {
          props,
          frames: [
            { pose: pose(startBody, hold), dbs: dbs1 },
            null,
            { pose: pose(endBody, hold), dbs: dbs1 },
          ],
        };
      }
      if (plan.combo === 'curl') {
        return {
          props,
          frames: [
            { pose: pose(startBody, both(hang)), dbs: dbs2 },
            { pose: pose(endBody, both(hang)), dbs: dbs2 },
            { pose: pose(startBody, both(A(12, 150))), dbs: dbs2 },
          ],
        };
      }
      return {
        props,
        frames: [
          { pose: pose(startBody, both(hang)), dbs: dbs2 },
          null,
          { pose: pose(endBody, both(hang)), dbs: dbs2 },
        ],
      };
    }
    case 'jumpSquat': {
      const bottom: Body = { ...s, hip: [36, 73], torso: 38 };
      const air: Body = {
        ...s,
        hip: [46, 48],
        nearLeg: { ankle: [48, 80], toe: [51, 84] },
        farLeg: { ankle: [44, 80], toe: [47, 84] },
      };
      return {
        props: [],
        frames: [
          { pose: pose(s, both(hang)), dbs: dbs2 },
          { pose: pose(bottom, both(hang)), dbs: dbs2 },
          { pose: pose(air, both(A(-8, -8))), dbs: dbs2 },
        ],
      };
    }
    case 'lunge': {
      const fwd = plan.variant === 'forward';
      const bottom: Body = {
        ...s,
        hip: fwd ? [50, 71] : [42, 71],
        torso: 4,
        nearLeg: fwd ? { ankle: [72, 88] } : { ankle: [64, 88] },
        farLeg: fwd ? { ankle: [32, 85], toe: [27, 90] } : { ankle: [24, 85], toe: [19, 90] },
      };
      const [a0, a1] = comboArms(both(hang), both(hang));
      const dbs = plan.arms === 'twoHands' || plan.arms === 'one' ? dbs1 : dbs2;
      return {
        props: [],
        frames: [{ pose: pose(s, a0), dbs }, null, { pose: pose(bottom, a1), dbs }],
      };
    }
    case 'splitSquat':
    case 'stepUp': {
      if (plan.pattern === 'stepUp') {
        const props = seatBox(52, 30, 72);
        const start: Body = {
          ...s,
          hip: [40, 58],
          nearLeg: { ankle: [60, 69], toe: [65, 71] },
          farLeg: { ankle: [40, 88] },
        };
        const end: Body = {
          ...s,
          hip: [56, 40],
          nearLeg: { ankle: [60, 69], toe: [65, 71] },
          farLeg: { ankle: [54, 70], toe: [58, 73] },
        };
        return {
          props,
          frames: [
            { pose: pose(start, both(hang)), dbs: dbs2 },
            null,
            { pose: pose(end, both(hang)), dbs: dbs2 },
          ],
        };
      }
      const onBench = plan.variant === 'rearFootOnBench';
      const props = onBench ? seatBox(4, 26, 70) : [];
      const rear: LegSpec = onBench
        ? { ankle: [22, 66], toe: [16, 69] }
        : { ankle: [26, 85], toe: [21, 90] };
      const top: Body = {
        ...s,
        hip: [44, 60],
        torso: 4,
        nearLeg: { ankle: [62, 88] },
        farLeg: rear,
      };
      const bottom: Body = { ...top, hip: [42, 72] };
      return {
        props,
        frames: [
          { pose: pose(top, both(hang)), dbs: dbs2 },
          null,
          { pose: pose(bottom, both(hang)), dbs: dbs2 },
        ],
      };
    }
    case 'deadlift': {
      const straight = plan.variant === 'straight';
      const bottom: Body = straight
        ? {
            ...s,
            hip: [38, 57],
            torso: 78,
            neck: -25,
            nearLeg: { ankle: [48, 88] },
            farLeg: { ankle: [44, 88] },
          }
        : { ...s, hip: [34, 66], torso: 64, neck: -25 };
      return {
        props: [],
        frames: [
          { pose: pose(s, both(hang)), dbs: dbs2 },
          null,
          { pose: pose(bottom, both(hang)), dbs: dbs2 },
        ],
      };
    }
    case 'pullThrough': {
      const bottom: Body = { ...s, hip: [36, 62], torso: 66, neck: -25 };
      const arms0 = both(A(-18, -20));
      return {
        props: [],
        frames: [
          { pose: pose(bottom, arms0), dbs: dbs1 },
          null,
          { pose: pose(s, both(hang)), dbs: dbs1 },
        ],
      };
    }
    case 'swing': {
      const bottom: Body = { ...s, hip: [36, 63], torso: 62, neck: -25 };
      return {
        props: [],
        frames: [
          { pose: pose(bottom, both(A(-22, -24))), dbs: dbs1 },
          { pose: pose(s, both(A(90, 92))), dbs: dbs1 },
          { pose: pose(s, both(A(172, 174))), dbs: dbs1 },
        ],
      };
    }
    case 'calfRaise': {
      if (plan.position === 'seated') {
        const b = seated(false).body;
        const hold = both({ reach: [58, 62], bend: -1 });
        return {
          props: seated(false).props,
          frames: [
            { pose: pose({ ...b, nearLeg: { ankle: [57, 88], toe: [62, 90] } }, hold), dbs: dbs1 },
            null,
            { pose: pose({ ...b, nearLeg: { ankle: [57, 83], toe: [62, 90] } }, hold), dbs: dbs1 },
          ],
        };
      }
      const block = plan.variant === 'block';
      const lift = block ? 3 : 0;
      const props: Shape[] = block ? [{ type: 'rect', x: 44, y: 87.5, w: 14, h: 4.5, r: 2 }] : [];
      const farLeg: LegSpec =
        plan.variant === 'oneLeg'
          ? { thigh: 6, shin: -60 }
          : { ankle: [45, 87 - lift], toe: [50, 90 - lift] };
      const low: Body = {
        ...s,
        hip: [46, 53.5 - lift],
        nearLeg: { ankle: [47, 87 - lift], toe: [53, 90 - lift] },
        farLeg,
      };
      const farHigh: LegSpec =
        plan.variant === 'oneLeg' ? farLeg : { ankle: [45, 82 - lift], toe: [50, 90 - lift] };
      const high: Body = {
        ...low,
        hip: [46, 48.5 - lift],
        nearLeg: { ankle: [47, 82 - lift], toe: [53, 90 - lift] },
        farLeg: farHigh,
      };
      return {
        props,
        frames: [
          { pose: pose(low, both(hang)), dbs: dbs2 },
          null,
          { pose: pose(high, both(hang)), dbs: dbs2 },
        ],
      };
    }
    case 'legCurl': {
      const b = proneFlat();
      const arms = both(A(-20, 60));
      return {
        props: b.props,
        frames: [
          { pose: pose(b.body, arms), dbs: [{ at: 'feet' }] },
          null,
          {
            pose: pose(
              { ...b.body, nearLeg: { thigh: -94, shin: 175 }, farLeg: { thigh: -95, shin: 176 } },
              arms,
            ),
            dbs: [{ at: 'feet' }],
          },
        ],
      };
    }
    case 'boxJump': {
      const sb = seated(false);
      const air: Body = {
        ...s,
        hip: [46, 46],
        nearLeg: { ankle: [48, 78], toe: [51, 82] },
        farLeg: { ankle: [44, 78], toe: [47, 82] },
      };
      return {
        props: sb.props,
        frames: [
          { pose: pose({ ...sb.body, torso: 25 }, both(A(-30, -30))), dbs: dbs2 },
          { pose: pose({ ...s, hip: [44, 64], torso: 25 }, both(A(10, 10))), dbs: dbs2 },
          { pose: pose(air, both(A(40, 40))), dbs: dbs2 },
        ],
      };
    }
    case 'burpee': {
      const squat: Body = {
        ...s,
        hip: [42, 76],
        torso: 60,
        neck: -20,
        nearLeg: { ankle: [50, 88] },
        farLeg: { ankle: [46, 88] },
      };
      return {
        props: [],
        frames: [
          { pose: pose(s, both(hang)), dbs: dbs2 },
          { pose: pose(squat, both({ reach: [68, 83.5], bend: 1 })), dbs: dbs2 },
          { pose: plankFrames(true, false, false), dbs: dbs2 },
        ],
      };
    }
    case 'pushUp': {
      const deep = plan.variant === 'deep';
      const close = plan.variant === 'close';
      return {
        props: [],
        frames: [
          { pose: plankFrames(true, deep, close), dbs: dbs2 },
          null,
          { pose: plankFrames(false, deep, close), dbs: dbs2 },
        ],
      };
    }
    case 'clean': {
      const hinge: Body = { ...s, hip: [36, 64], torso: 60, neck: -20 };
      const catchB: Body = { ...s, hip: [44, 60], torso: 6 };
      return {
        props: [],
        frames: [
          { pose: pose(hinge, both(hang)), dbs: dbs2 },
          { pose: pose(s, both(A(-6, 40))), dbs: dbs2 },
          { pose: pose(catchB, both(A(30, 172))), dbs: dbs2 },
        ],
      };
    }
    case 'snatch': {
      const hinge: Body = { ...s, hip: [36, 66], torso: 58, neck: -20 };
      return {
        props: [],
        frames: [
          { pose: pose(hinge, { near: hang, far: A(30, 40) }), dbs: dbs1 },
          { pose: pose(s, { near: A(60, 150), far: A(-5, -5) }), dbs: dbs1 },
          { pose: pose(s, { near: A(176, 178), far: A(-5, -5) }), dbs: dbs1 },
        ],
      };
    }
    case 'carry': {
      const step1: Body = {
        ...s,
        nearLeg: { ankle: [56, 88] },
        farLeg: { ankle: [36, 87], toe: [40, 90] },
      };
      const step2: Body = {
        ...s,
        nearLeg: { ankle: [38, 87], toe: [42, 90] },
        farLeg: { ankle: [54, 88] },
      };
      const arms = plan.variant === 'overhead' ? { near: A(178, 178), far: A(-3, -3) } : both(hang);
      const dbs = plan.variant === 'overhead' ? dbs1 : dbs2;
      return {
        props: [],
        frames: [{ pose: pose(step1, arms), dbs }, null, { pose: pose(step2, arms), dbs }],
      };
    }
    case 'sidePlankFly': {
      const ankle: Pt = [14, 86];
      const u: Pt = [0.95, -0.31];
      const hip = along(ankle, u, 34);
      const body: Body = {
        hip,
        torso: 72,
        neck: -10,
        nearLeg: { ankle, toe: [18, 91] },
        farLeg: { ankle: [ankle[0] - 2, ankle[1]], toe: [16, 91] },
      };
      const support = A(4, 90);
      return {
        props: mat(8, 92),
        frames: [
          { pose: pose(body, { near: A(40, 40, { len: 0.5 }), far: support }), dbs: dbs1 },
          null,
          { pose: pose(body, { near: A(176, 178), far: support }), dbs: dbs1 },
        ],
      };
    }
    default:
      return null;
  }
}

/** The three-frame figure for an exercise plan. */
export function figureFor(plan: Plan): Figure {
  return frontFigure(plan) ?? legFigure(plan) ?? armFigure(plan);
}
