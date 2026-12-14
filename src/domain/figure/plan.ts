/**
 * Reads an exercise name from Aneesh's list and works out what the movement is:
 * the pattern, the body position, how the arms work and the grip. Both the figure
 * drawings and the how-to steps are built from this plan.
 */

export type Pattern =
  | 'curl'
  | 'highCurl'
  | 'kickback'
  | 'overheadExtension'
  | 'lyingExtension'
  | 'tatePress'
  | 'pullover'
  | 'aroundWorld'
  | 'overheadPress'
  | 'sidePress'
  | 'cubanPress'
  | 'pushPress'
  | 'chestPress'
  | 'fly'
  | 'rearRaise'
  | 'lateralRaise'
  | 'lateralToFront'
  | 'ironCross'
  | 'frontRaise'
  | 'uprightRow'
  | 'shrug'
  | 'row'
  | 'externalRotation'
  | 'shoulderRaise'
  | 'wristCurl'
  | 'forearmRotation'
  | 'spellCaster'
  | 'sidePlankFly'
  | 'squat'
  | 'jumpSquat'
  | 'lunge'
  | 'splitSquat'
  | 'stepUp'
  | 'deadlift'
  | 'pullThrough'
  | 'calfRaise'
  | 'legCurl'
  | 'boxJump'
  | 'burpee'
  | 'clean'
  | 'snatch'
  | 'swing'
  | 'carry'
  | 'pushUp'
  | 'sideBend';

export type Position =
  | 'standing'
  | 'seated'
  | 'flat'
  | 'incline'
  | 'decline'
  | 'floor'
  | 'proneIncline'
  | 'proneFlat'
  | 'proneFloor'
  | 'bentOver'
  | 'seatedBent'
  | 'kneeling'
  | 'sideLying'
  | 'preacher'
  | 'standingPreacher'
  | 'stork'
  | 'supported';

export type Arms = 'both' | 'one' | 'alt' | 'twoHands';
export type Grip = 'default' | 'neutral' | 'overhand' | 'underhand' | 'zottman';

export type Plan = {
  pattern: Pattern;
  position: Position;
  arms: Arms;
  grip: Grip;
  /** Extra arm move done with a leg pattern, or a second move after the first. */
  combo?: 'curl' | 'extension' | 'bowl' | 'press';
  /** Small variations the drawing and steps both respect. */
  variant?: string;
};

const any = (s: string, words: string[]) => words.some(w => s.includes(w));

export function gripOf(n: string): Grip {
  if (n.includes('zottman')) {
    return 'zottman';
  }
  if (
    any(n, ['hammer', 'neutral', 'palms in', 'palm in', 'palm-in', 'palms facing in', 'palms-in'])
  ) {
    return 'neutral';
  }
  if (any(n, ['revers', 'pronat', 'palms-down', 'palms down'])) {
    return 'overhand';
  }
  if (any(n, ['supinat', 'palms-up', 'palms up', 'palm up'])) {
    return 'underhand';
  }
  return 'default';
}

function armsOf(n: string): Arms {
  if (any(n, ['alternat', 'see-saw'])) {
    return 'alt';
  }
  if (n.includes('single dumbbell') || n.includes('waiter')) {
    return 'twoHands';
  }
  if (any(n, ['one arm', 'one-arm', 'single arm', 'one hand', 'single extension', 'across face'])) {
    return 'one';
  }
  return 'both';
}

/** Position for lying, seated and bent-over variants, from the words in the name. */
function benchPosition(n: string, setup: 'dumbbell' | 'bench', fallback: Position): Position {
  const proneWords = [
    'prone',
    'row',
    'shrug',
    'rear',
    'y-raise',
    't-raise',
    'spider',
    'over incline',
  ];
  if (n.includes('prone') || n.includes('spider')) {
    return 'proneIncline';
  }
  if (n.includes('decline')) {
    return 'decline';
  }
  if (n.includes('incline')) {
    return any(n, proneWords) ? 'proneIncline' : 'incline';
  }
  if (n.includes('on floor') || n.includes('floor')) {
    return any(n, ['rear', 'prone']) ? 'proneFloor' : 'floor';
  }
  if (n.includes('lying')) {
    return any(n, ['rear', 'femoral', 'row']) ? 'proneFlat' : 'flat';
  }
  if (
    any(n, [
      'bench press',
      'chest press',
      'bench fly',
      'flat bench',
      'close grip press',
      'reverse bench',
    ])
  ) {
    return 'flat';
  }
  if (n.includes('seated') && any(n, ['bent over', 'bent-over'])) {
    return 'seatedBent';
  }
  if (any(n, ['bent over', 'bent-over', 'head on bench'])) {
    return 'bentOver';
  }
  if (
    n.includes('seated') ||
    (setup === 'bench' && fallback === 'standing' && !n.includes('standing'))
  ) {
    return 'seated';
  }
  return fallback;
}

export function planFor(name: string, setup: 'dumbbell' | 'bench'): Plan {
  const n = name.toLowerCase();
  const grip = gripOf(n);
  const arms = armsOf(n);
  const plan = (pattern: Pattern, position: Position, extra: Partial<Plan> = {}): Plan => ({
    pattern,
    position,
    arms,
    grip,
    ...extra,
  });

  // Whole-body and leg moves first, since many of them also name an arm move.
  if (n.includes('burpee')) {
    return plan('burpee', 'standing', { arms: 'both' });
  }
  if (n.includes('box jump')) {
    return plan('boxJump', 'seated', { arms: 'both' });
  }
  if (n.includes('plyo')) {
    return plan('jumpSquat', 'standing', { arms: 'both' });
  }
  if (n.includes('snatch')) {
    return plan('snatch', 'standing', { arms: 'one' });
  }
  if (n.includes('clean')) {
    return plan('clean', 'standing', { arms: 'both' });
  }
  if (n.includes('push press')) {
    return plan('pushPress', 'standing');
  }
  if (n.includes('swing')) {
    return plan('swing', 'standing', { arms: 'twoHands' });
  }
  if (n.includes('pull through')) {
    return plan('pullThrough', 'standing', { arms: 'twoHands' });
  }
  if (any(n, ['carry', 'farmer'])) {
    return plan('carry', 'standing', { variant: n.includes('overhead') ? 'overhead' : undefined });
  }
  if (any(n, ['push up', 'push-up'])) {
    return plan('pushUp', 'standing', {
      arms: 'both',
      variant: n.includes('deep') ? 'deep' : n.includes('close') ? 'close' : undefined,
    });
  }
  if (n.includes('side plank')) {
    return plan('sidePlankFly', 'standing', { arms: 'one' });
  }
  if (n.includes('spell caster')) {
    return plan('spellCaster', 'standing', { arms: 'twoHands' });
  }
  if (n.includes('side bend')) {
    return plan('sideBend', 'standing', { arms: 'one' });
  }
  if (n.includes('calf raise')) {
    return plan('calfRaise', n.includes('seated') ? 'seated' : 'standing', {
      arms: 'both',
      variant:
        n.includes('one leg') || n.includes('single leg')
          ? 'oneLeg'
          : n.includes('on a dumbbell')
          ? 'block'
          : undefined,
    });
  }
  if (n.includes('femoral') || n.includes('leg curl')) {
    return plan('legCurl', 'proneFlat', { arms: 'both' });
  }
  if (n.includes('step-up split squat')) {
    return plan('splitSquat', 'standing', { arms: 'both', variant: 'rearFootOnBench' });
  }
  if (n.includes('step-up') || n.includes('step up')) {
    return plan('stepUp', 'standing', { arms: 'both' });
  }
  if (n.includes('lunge')) {
    const combo = n.includes('bowling')
      ? 'bowl'
      : n.includes('curl')
      ? 'curl'
      : n.includes('extension')
      ? 'extension'
      : undefined;
    return plan('lunge', 'standing', {
      arms: combo === 'extension' ? 'twoHands' : n.includes('contralateral') ? 'one' : 'both',
      combo,
      variant: n.includes('forward') || n.includes('contralateral') ? 'forward' : undefined,
    });
  }
  if (n.includes('split squat')) {
    return plan('splitSquat', 'standing', {
      arms: 'both',
      variant: setup === 'bench' ? 'rearFootOnBench' : undefined,
    });
  }
  if (n.includes('squat')) {
    let variant: string | undefined;
    if (n.includes('single leg')) {
      variant = 'singleLeg';
    } else if (n.includes('to a bench') || n.includes('bench squat')) {
      variant = 'toBench';
    } else if (n.includes('supported')) {
      variant = 'supported';
    } else if (n.includes('goblet')) {
      variant = 'goblet';
    } else if (n.includes('plie')) {
      variant = 'sumo';
    }
    return plan('squat', 'standing', {
      arms: variant === 'goblet' ? 'twoHands' : 'both',
      combo: n.includes('curl') ? 'curl' : undefined,
      variant,
    });
  }
  if (n.includes('deadlift')) {
    return plan('deadlift', 'standing', {
      arms: 'both',
      variant: n.includes('single leg')
        ? 'singleLeg'
        : any(n, ['stiff', 'straight', 'romanian'])
        ? 'straight'
        : undefined,
    });
  }
  if (n.includes('shrug')) {
    return plan(
      'shrug',
      n.includes('middle back') || n.includes('decline')
        ? 'proneIncline'
        : benchPosition(n, setup, 'standing'),
      {
        variant: n.includes('middle back') ? 'retract' : undefined,
      },
    );
  }

  // Forearms.
  if (n.includes('wrist curl') || n.includes('finger curl')) {
    return plan(
      'wristCurl',
      n.includes('over bench') || n.includes('over a bench') ? 'kneeling' : 'seated',
      {
        variant: n.includes('finger') ? 'finger' : undefined,
      },
    );
  }
  if (any(n, ['pronation', 'supination', 'rotate'])) {
    return plan(
      'forearmRotation',
      n.includes('lying') ? (n.includes('floor') ? 'floor' : 'flat') : 'seated',
      {
        variant: n.includes('supination') ? 'supinate' : 'pronate',
      },
    );
  }

  // Arms.
  if (n.includes('preacher') || n.includes('curl over incline bench')) {
    return plan('curl', n.includes('standing') ? 'standingPreacher' : 'preacher');
  }
  if (n.includes('concentration')) {
    return plan('curl', n.includes('standing') ? 'bentOver' : 'seatedBent', {
      arms: 'one',
      variant: 'concentration',
    });
  }
  if (n.includes('stork')) {
    return plan(n.includes('kickback') ? 'kickback' : 'curl', 'stork');
  }
  if (n.includes('kickback')) {
    return plan('kickback', n.includes('seated') ? 'seatedBent' : 'bentOver');
  }
  if (n.includes('tate press') || n.includes('elbow press')) {
    return plan('tatePress', 'flat');
  }
  if (n.includes('extension') || n.includes('triceps press')) {
    if (any(n, ['bent over', 'bent-over'])) {
      return plan('kickback', n.includes('seated') ? 'seatedBent' : 'bentOver', {
        variant: 'extension',
      });
    }
    if (any(n, ['overhead', 'seated', 'standing', 'triceps press'])) {
      const two = !any(n, ['one arm', 'one-arm']) && !n.includes('alternat');
      return plan('overheadExtension', n.includes('standing') ? 'standing' : 'seated', {
        arms: two ? 'twoHands' : arms,
      });
    }
    return plan(
      'lyingExtension',
      benchPosition(n, setup, 'flat') === 'seated' ? 'flat' : benchPosition(n, setup, 'flat'),
    );
  }
  if (
    n.includes('around the world') ||
    n.includes('around world') ||
    n.includes('around pullover')
  ) {
    return plan('aroundWorld', n.includes('standing') ? 'standing' : 'flat', { arms: 'both' });
  }
  if (n.includes('pullover')) {
    return plan('pullover', 'flat', {
      arms: 'twoHands',
      variant: n.includes('bent-arm') ? 'bentArm' : undefined,
    });
  }
  if (n.includes('high curl')) {
    return plan('highCurl', 'standing');
  }
  if (n.includes('curl')) {
    return plan('curl', benchPosition(n, setup, 'standing'), {
      variant: n.includes('cross body') ? 'crossBody' : n.includes('press') ? 'press' : undefined,
      combo: n.includes('press') ? 'press' : undefined,
    });
  }

  // Back and shoulders.
  if (n.includes('upright row')) {
    return plan('uprightRow', 'standing');
  }
  if (any(n, ['fly', 'flye', 'breeding'])) {
    if (any(n, ['rear', 'reverse'])) {
      return plan(
        'rearRaise',
        benchPosition(n, setup, 'bentOver') === 'seated'
          ? 'seatedBent'
          : benchPosition(n, setup, 'bentOver'),
        {
          variant: n.includes('rotation') ? 'rotate' : undefined,
        },
      );
    }
    const pos = benchPosition(n, setup, 'flat');
    return plan('fly', pos === 'seated' || pos === 'standing' ? 'flat' : pos, {
      variant: n.includes('twist') ? 'twist' : undefined,
    });
  }
  if (n.includes('row')) {
    let pos = benchPosition(n, setup, 'bentOver');
    if (pos === 'seated' || pos === 'standing') {
      pos = 'bentOver';
    }
    return plan('row', pos, {
      variant: n.includes('rear delt') ? 'wide' : undefined,
      position: pos === 'bentOver' && arms === 'one' && setup === 'bench' ? 'supported' : pos,
    });
  }
  if (any(n, ['rear delt', 'rear lateral', 'deltoid rear', 'y-raise', 't-raise'])) {
    let pos = benchPosition(n, setup, 'bentOver');
    if (pos === 'flat' || pos === 'standing') {
      pos = n.includes('lying') ? 'proneFlat' : 'bentOver';
    }
    if (pos === 'seated') {
      pos = 'seatedBent';
    }
    return plan('rearRaise', pos, {
      variant: n.includes('y-raise') ? 'y' : n.includes('t-raise') ? 't' : undefined,
    });
  }
  if (n.includes('iron cross')) {
    return plan('ironCross', 'standing', { arms: 'both' });
  }
  if (n.includes('external') && n.includes('rotation')) {
    return plan('externalRotation', n.includes('upright') ? 'standing' : 'sideLying', {
      arms: n.includes('upright') ? 'both' : 'one',
    });
  }
  if (n.includes('cuban')) {
    return plan('cubanPress', 'standing');
  }
  if (n.includes('side press') || n.includes('see-saw')) {
    return plan('sidePress', 'standing', {
      arms: n.includes('see-saw') || n.includes('alternat') ? 'alt' : arms,
    });
  }
  if (n.includes('shoulder raise')) {
    return plan('shoulderRaise', 'incline', { arms: 'both' });
  }
  const chestWords = [
    'bench press',
    'chest press',
    'hammer press',
    'palm-in press',
    'close grip press',
    'reverse grip press',
    'bench with palms',
    'twisting bench',
    'reverse bench',
    'floor press',
    'lying one arm press',
    'incline one arm press',
    'incline alternate press',
    'decline one arm',
    'db bench press',
    'neutral grip bench',
  ];
  if (any(n, chestWords)) {
    const pos = benchPosition(n, setup, 'flat');
    return plan('chestPress', pos === 'seated' || pos === 'standing' ? 'flat' : pos);
  }
  if (n.includes('press') && (n.includes('incline') || n.includes('decline'))) {
    return plan('chestPress', n.includes('decline') ? 'decline' : 'incline');
  }
  if (n.includes('press') || n.includes('alternate shoulder')) {
    const pos = n.includes('standing') || setup === 'dumbbell' ? 'standing' : 'seated';
    return plan('overheadPress', pos, { variant: n.includes('w-press') ? 'w' : undefined });
  }
  if (n.includes('lateral') && n.includes('front')) {
    return plan('lateralToFront', 'standing', { arms: 'both' });
  }
  if (
    n.includes('front') ||
    n.includes('incline raise') ||
    n.includes('single dumbbell raise') ||
    n.includes('standing alternate raise')
  ) {
    const pos = n.includes('incline')
      ? 'incline'
      : n.includes('seated') || (setup === 'bench' && !n.includes('standing'))
      ? 'seated'
      : 'standing';
    return plan('frontRaise', pos, { variant: n.includes('above head') ? 'overhead' : undefined });
  }
  if (any(n, ['lateral', 'deltoid raise', 'scaption', 'full can', 'power partials', 'raise'])) {
    let pos: Position = n.includes('seated') ? 'seated' : 'standing';
    if (any(n, ['lying', 'side lying', 'incline one arm lateral'])) {
      pos = 'sideLying';
    } else if (n.includes('with support')) {
      pos = 'supported';
    } else if (setup === 'bench' && !n.includes('standing') && pos === 'standing') {
      pos = 'seated';
    }
    return plan('lateralRaise', pos, {
      variant: n.includes('power partials')
        ? 'partial'
        : n.includes('bent arm')
        ? 'bentArm'
        : undefined,
    });
  }
  return plan(setup === 'bench' ? 'chestPress' : 'curl', setup === 'bench' ? 'flat' : 'standing');
}
