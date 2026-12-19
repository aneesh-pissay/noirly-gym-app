/**
 * How-to steps for every exercise in Aneesh's list, written for Noirly Gym from the movement plan.
 * Each exercise gets a setup line, the movement in two or three lines, and one form cue.
 */
import { planFor, type Plan, type Position } from './plan';

const SETUP: Record<Position, string> = {
  standing: 'Stand tall with your feet about hip-width apart.',
  seated: 'Sit on the end of a bench with your feet flat on the floor and your back straight.',
  flat: 'Lie on your back on a flat bench with your feet flat on the floor.',
  incline:
    'Set a bench to about 30 to 45 degrees and lie back on it with your feet flat on the floor.',
  decline: 'Lie back on a decline bench with your legs hooked under the pads.',
  floor: 'Lie on your back on the floor with your knees bent and your feet flat.',
  proneIncline:
    'Set a bench to about 30 to 45 degrees and lie face down on it with your chest on the pad.',
  proneFlat: 'Lie face down on a flat bench with your head just past the end.',
  proneFloor: 'Lie face down on the floor with your forehead resting on a mat.',
  bentOver:
    'Stand with your knees slightly bent and hinge forward at the hips until your back is nearly parallel to the floor, keeping it flat.',
  seatedBent:
    'Sit on the end of a bench and lean forward from the hips until your chest is close to your thighs.',
  kneeling: 'Kneel beside a flat bench, facing it.',
  sideLying:
    'Lie on your side on a flat bench or the floor, with your bottom arm supporting your head.',
  preacher: 'Sit at a preacher bench with the backs of your upper arms resting on the pad.',
  standingPreacher:
    'Stand behind an incline bench and drape the back of your upper arm over the top of the pad.',
  stork: 'Stand on one leg with the other foot lifted behind you, keeping your hips level.',
  supported:
    'Put one knee and the same-side hand on a flat bench, keep your back flat, and stand the other foot on the floor.',
};

function holdLine(plan: Plan, where = ''): string {
  let grip = gripWords(plan);
  if (plan.arms === 'one') {
    grip = grip.replace('palms', 'palm').replace('each other', 'in');
  }
  const w = where ? ` ${where}` : '';
  const g = grip ? `, ${grip}` : '';
  switch (plan.arms) {
    case 'twoHands':
      return `Hold one dumbbell with both hands${w}.`;
    case 'one':
      return `Hold a dumbbell in one hand${w}${g}.`;
    default:
      return `Hold a dumbbell in each hand${w}${g}.`;
  }
}

/** Rewords plural lines for a one-arm or one-dumbbell exercise. */
function singular(line: string, arms: Plan['arms']): string {
  if (arms !== 'one' && arms !== 'twoHands') {
    return line;
  }
  let out = line
    .replace(/\bdumbbells\b/g, 'dumbbell')
    .replace(/\bthem\b/g, 'it')
    .replace(/\bThem\b/g, 'It')
    .replace(/\bthey are\b/g, 'it is')
    .replace(/\bthey\b/g, 'it')
    .replace(/\bback together\b/g, 'back');
  if (arms === 'one') {
    out = out
      .replace(/\byour upper arms\b/g, 'your upper arm')
      .replace(/\byour arms\b/g, 'your arm')
      .replace(/\byour elbows\b/g, 'your elbow')
      .replace(/\byour forearms\b/g, 'your forearm')
      .replace(/\byour wrists\b/g, 'your wrist')
      .replace(/\byour palms\b/g, 'your palm')
      .replace(/\b(toward|to|at|above|over) your shoulders\b/g, '$1 your shoulder')
      .replace(/\bit are\b/g, 'it is')
      .replace(/\bit point\b/g, 'it points')
      .replace(/\bboth arms\b/g, 'your arm')
      .replace(/\byour arm are\b/g, 'your arm is')
      .replace(/\bdumbbell stand\b/g, 'dumbbell stands')
      .replace(/\bforearm turn\b/g, 'forearm turns')
      .replace(/\bon your thighs\b/g, 'on your thigh')
      .replace(/\bpast your knees\b/g, 'past your knee')
      .replace(/\bat your sides\b/g, 'at your side')
      .replace(/\bby your sides\b/g, 'by your side')
      .replace(/\bto the sides\b/g, 'to the side')
      .replace(/\bthe sides of your\b/g, 'the side of your')
      .replace(/\belbows (at|slightly|under)\b/g, 'elbow $1');
  }
  return out;
}

function gripWords(plan: Plan): string {
  switch (plan.grip) {
    case 'neutral':
      return 'palms facing each other';
    case 'overhand':
      return 'palms facing down';
    case 'underhand':
      return 'palms facing up';
    case 'zottman':
      return 'palms facing up';
    default:
      return '';
  }
}

function armsLine(plan: Plan): string | null {
  if (plan.arms === 'one') {
    return 'Finish your reps on one side, then switch to the other arm.';
  }
  if (plan.arms === 'alt') {
    return 'Alternate arms, one rep each side.';
  }
  return null;
}

/** setup or hold left out uses the default line; null drops the line. */
type Text = { moves: string[]; cue: string; hold?: string | null; setup?: string | null };

function patternText(plan: Plan, n: string): Text {
  const pos = plan.position;
  switch (plan.pattern) {
    case 'curl': {
      if (plan.combo === 'press') {
        return {
          moves: [
            'Curl the dumbbells up to your shoulders, keeping your elbows close to your sides.',
            'Turn your palms forward and press the dumbbells straight overhead.',
            'Lower them back to your shoulders, then uncurl them to your sides.',
          ],
          cue: 'Brace your core so your lower back does not arch during the press.',
        };
      }
      const lines: string[] = [];
      if (pos === 'preacher' || pos === 'standingPreacher') {
        lines.push(
          'Start with your arms almost straight on the pad.',
          'Curl the dumbbells up toward your shoulders, keeping your upper arms pressed into the pad.',
        );
      } else if (plan.variant === 'concentration') {
        lines.push(
          pos === 'seatedBent'
            ? 'Rest the back of your upper arm against your inner thigh and let the dumbbell hang.'
            : 'Let your working arm hang straight down, and rest your free hand on your knee.',
          'Curl the dumbbell up toward your shoulder, moving only your forearm.',
        );
      } else if (pos === 'incline') {
        lines.push(
          'Let your arms hang straight down behind your body.',
          'Curl the dumbbells up toward your shoulders without letting your elbows drift forward.',
        );
      } else if (pos === 'proneIncline') {
        lines.push(
          'Let your arms hang straight down in front of the bench.',
          'Curl the dumbbells up toward your shoulders, keeping your upper arms still.',
        );
      } else if (pos === 'flat') {
        lines.push(
          'Let your arms hang down beside the bench with your elbows straight.',
          'Curl the dumbbells up toward your shoulders, keeping your upper arms still.',
        );
      } else if (plan.variant === 'crossBody') {
        lines.push(
          'Start with your arms by your sides.',
          'Curl one dumbbell up and across your body toward the opposite shoulder.',
        );
      } else if (n.includes('waiter')) {
        lines.push(
          'Hold the dumbbell upright by one end, palms flat under the top plate like a tray.',
          'Curl it up toward your chest, keeping your elbows close to your sides.',
        );
      } else if (n.includes('inner')) {
        lines.push(
          'Start with your arms by your sides and turn your elbows slightly out.',
          'Curl the dumbbells up and slightly outward, keeping your palms facing up.',
        );
      } else if (n.includes('wide')) {
        lines.push(
          'Start with your arms hanging and your elbows angled away from your body.',
          'Curl the dumbbells up toward your shoulders.',
        );
      } else {
        lines.push(
          'Start with your arms straight by your sides.',
          'Curl the dumbbells up toward your shoulders, keeping your elbows close to your body.',
        );
      }
      if (plan.grip === 'zottman') {
        lines.push(
          'At the top, turn your palms to face down, lower slowly, then turn them up again at the bottom.',
        );
      } else {
        lines.push('Squeeze at the top, then lower slowly to the start.');
      }
      return {
        hold: n.includes('waiter') ? null : undefined,
        moves: lines,
        cue: 'Keep your upper arms still and do not swing your body.',
      };
    }
    case 'highCurl':
      return {
        moves: [
          'Raise your upper arms out to the sides at shoulder height, palms facing up.',
          'Curl the dumbbells in toward your ears, keeping your elbows at shoulder height.',
          'Straighten your arms back out slowly.',
        ],
        cue: 'Keep your shoulders down away from your ears.',
      };
    case 'kickback': {
      const ext = plan.variant === 'extension';
      return {
        moves: [
          'Bring your upper arms up so they are close to your body and in line with your back, elbows bent.',
          ext
            ? 'Straighten your elbows to extend the dumbbells back and up.'
            : 'Kick the dumbbells back until your arms are straight.',
          'Pause, then bend your elbows to lower slowly.',
        ],
        cue: 'Only your forearms move; keep your upper arms pinned in place.',
      };
    }
    case 'overheadExtension':
      return {
        hold:
          plan.arms === 'twoHands'
            ? 'Hold one dumbbell with both hands, cupping the top plate.'
            : null,
        moves: [
          'Press the dumbbell straight up over your head.',
          'Bend your elbows to lower it behind your head until your forearms pass parallel to the floor.',
          'Straighten your arms to raise it back overhead.',
        ],
        cue: 'Keep your elbows pointing forward and close to your head.',
      };
    case 'lyingExtension':
      return {
        hold: holdLine(plan, 'straight up above your shoulders'),
        moves: [
          n.includes('across face')
            ? 'Bend your elbow to lower the dumbbell across your face toward the opposite shoulder.'
            : 'Bend your elbows to lower the dumbbells toward the sides of your head.',
          'Straighten your arms to press them back up.',
        ],
        cue: 'Keep your upper arms still and pointing up the whole time.',
      };
    case 'tatePress':
      return {
        moves: [
          'Hold the dumbbells above your chest with your elbows pointing out and the ends almost touching.',
          'Bend your elbows to lower the dumbbells until they touch your chest.',
          'Straighten your arms to press them back up.',
        ],
        cue: 'Keep your elbows flared out and your shoulders on the bench.',
      };
    case 'pullover':
      return {
        hold: 'Hold one dumbbell with both hands, cupping the top plate, above your chest.',
        moves: [
          plan.variant === 'bentArm'
            ? 'Keep a deep bend in your elbows and lower the dumbbell back over your head.'
            : 'Keep a slight bend in your elbows and lower the dumbbell back over your head in an arc.',
          'Stop when you feel a stretch in your chest and upper back.',
          'Pull it back over your chest along the same arc.',
        ],
        cue: 'Keep your hips down and do not let your lower back arch.',
      };
    case 'aroundWorld':
      return pos === 'standing'
        ? {
            moves: [
              'Start with the dumbbells in front of your thighs.',
              'Raise your arms out to the sides and keep going until the dumbbells meet overhead.',
              'Lower them along the same path.',
            ],
            cue: 'Keep a slight bend in your elbows and move slowly.',
          }
        : {
            moves: [
              'Start with your arms by your hips, palms facing up.',
              'Sweep the dumbbells out to the sides and over your head in a wide half circle.',
              'Bring them back down along the same path to your hips.',
            ],
            cue: 'Keep a slight bend in your elbows and use a light weight.',
          };
    case 'overheadPress': {
      const arnold = n.includes('arnold');
      const w = plan.variant === 'w';
      const scott = n.includes('scott');
      return {
        moves: [
          arnold
            ? 'Start with the dumbbells in front of your shoulders, palms facing you.'
            : w
            ? 'Start with your elbows bent and tucked low so your arms make a W shape.'
            : scott
            ? 'Start with your elbows wide and the dumbbells level with your shoulders.'
            : 'Start with the dumbbells at shoulder height, elbows under your wrists.',
          arnold
            ? 'Turn your palms forward as you press the dumbbells overhead.'
            : 'Press the dumbbells straight up until your arms are almost straight.',
          'Lower them slowly back to the start.',
        ],
        cue: 'Brace your core and keep your lower back from arching.',
      };
    }
    case 'sidePress':
      return {
        hold: holdLine(plan, 'at shoulder height'),
        moves: [
          'Press one dumbbell up while leaning slightly to the opposite side.',
          'Lower it as you press the other dumbbell up and lean the other way.',
        ],
        cue: 'Keep your hips still and let only your upper body tilt.',
      };
    case 'cubanPress':
      return {
        moves: [
          'Lift your elbows out to the sides to shoulder height, forearms hanging down.',
          'Rotate your forearms up until the dumbbells point to the ceiling.',
          'Press the dumbbells overhead, then reverse each step to lower.',
        ],
        cue: 'Use a light weight and keep your elbows at shoulder height while you rotate.',
      };
    case 'pushPress':
      return {
        hold: holdLine(plan, 'at your shoulders'),
        moves: [
          'Dip a few inches by bending your knees, then drive up through your legs.',
          'Use that drive to press the dumbbells overhead, then lower them to your shoulders.',
        ],
        cue: 'Keep the dip short and your chest up.',
      };
    case 'chestPress': {
      const start =
        pos === 'floor'
          ? 'Lower the dumbbells until your upper arms touch the floor.'
          : n.includes('close grip')
          ? 'Press the dumbbells together and lower them to your chest with your elbows close to your sides.'
          : 'Lower the dumbbells to the sides of your chest, elbows at about 45 degrees from your body.';
      return {
        hold: holdLine(plan, 'straight up over your chest'),
        moves: [
          start,
          n.includes('twisting')
            ? 'Press them back up, turning your palms to face each other at the top.'
            : 'Press them back up until your arms are straight.',
        ],
        cue: 'Keep your shoulder blades pulled back and your feet planted.',
      };
    }
    case 'fly':
      return {
        hold: holdLine({ ...plan, grip: 'neutral' }, 'straight up over your chest'),
        moves: [
          'Keep a slight bend in your elbows and open your arms out to the sides in a wide arc until you feel a stretch in your chest.',
          plan.variant === 'twist'
            ? 'Bring them back together over your chest, turning your little fingers in at the top.'
            : 'Bring them back together over your chest along the same arc.',
        ],
        cue: 'Keep the bend in your elbows fixed; do not turn it into a press.',
      };
    case 'rearRaise': {
      const end =
        plan.variant === 'y'
          ? 'up and forward into a Y shape'
          : plan.variant === 't'
          ? 'straight out to the sides into a T shape'
          : 'out to the sides until they are level with your back';
      return {
        moves: [
          'Let the dumbbells hang straight down, elbows slightly bent.',
          `Raise your arms ${end}.`,
          plan.variant === 'rotate'
            ? 'At the top, rotate your forearms up, then reverse and lower slowly.'
            : 'Squeeze your shoulder blades together, then lower slowly.',
        ],
        cue: 'Lead with your elbows and keep your neck relaxed.',
      };
    }
    case 'lateralRaise': {
      if (pos === 'sideLying') {
        return {
          setup: n.includes('incline')
            ? 'Set a bench to a low incline and lie on your side on it, with your bottom arm supporting your head.'
            : undefined,
          moves: [
            'Rest the dumbbell in front of your top thigh.',
            'Raise it up and out until your arm points to the ceiling.',
            'Lower it slowly back to your thigh.',
          ],
          cue: 'Keep a slight bend in your elbow and move slowly.',
        };
      }
      const partial = plan.variant === 'partial';
      const scap = n.includes('scaption') || n.includes('full can');
      return {
        moves: [
          partial
            ? 'Raise the dumbbells out to the sides to about shoulder height.'
            : 'Start with the dumbbells at your sides, elbows slightly bent.',
          partial
            ? 'Make short pulses up and down above shoulder height.'
            : scap
            ? 'Raise them up and slightly forward, thumbs up, until they reach shoulder height.'
            : plan.variant === 'bentArm'
            ? 'Keeping your elbows bent at 90 degrees, raise them out to the sides to shoulder height.'
            : 'Raise them out to the sides until your arms are level with your shoulders.',
          'Lower them slowly.',
        ],
        setup:
          pos === 'supported'
            ? 'Stand beside a bench or rack and hold it with your free hand, leaning away slightly.'
            : undefined,
        cue: 'Lead with your elbows and do not shrug your shoulders.',
      };
    }
    case 'lateralToFront':
      return {
        moves: [
          'Raise the dumbbells out to the sides to shoulder height.',
          'Keeping them at shoulder height, sweep them forward until they are in front of you.',
          'Lower them, then repeat, or reverse the path on the next rep.',
        ],
        cue: 'Use a light weight and keep a slight bend in your elbows.',
      };
    case 'ironCross':
      return {
        moves: [
          'Raise the dumbbells in front of you to shoulder height.',
          'Keeping them at shoulder height, open your arms out to the sides.',
          'Bring them back to the front, then lower them.',
        ],
        cue: 'Keep a slight bend in your elbows and your shoulders down.',
      };
    case 'frontRaise':
      return {
        moves: [
          pos === 'incline'
            ? 'Let your arms hang straight down beside the bench.'
            : 'Start with the dumbbells in front of your thighs.',
          plan.variant === 'overhead'
            ? 'Raise your arms straight in front of you and keep going until they are overhead.'
            : pos === 'incline'
            ? 'Raise your arms straight forward until they point to the ceiling.'
            : 'Raise them straight in front of you to shoulder height.',
          'Lower them slowly.',
        ],
        cue: 'Keep a slight bend in your elbows and do not swing.',
      };
    case 'uprightRow':
      return {
        hold: holdLine(plan, 'in front of your thighs'),
        moves: [
          'Pull them straight up along your body, leading with your elbows, to chest height.',
          'Lower them slowly.',
        ],
        cue: 'Keep the dumbbells close to your body and stop if your shoulders pinch.',
      };
    case 'shrug':
      return plan.variant === 'retract'
        ? {
            moves: [
              'Let your arms hang straight down.',
              'Squeeze your shoulder blades together without bending your elbows much.',
              'Hold for a second, then relax.',
            ],
            cue: 'Think about pulling your shoulders back, not up.',
          }
        : {
            moves: [
              'Let your arms hang straight.',
              'Lift your shoulders up toward your ears as high as you can.',
              'Hold for a second, then lower slowly.',
            ],
            cue: 'Do not roll your shoulders; move straight up and down.',
          };
    case 'row': {
      const wide = plan.variant === 'wide';
      return {
        moves: [
          'Let the dumbbells hang straight down.',
          wide
            ? 'Pull them up with your elbows flaring out to the sides.'
            : 'Pull them up toward your hips, keeping your elbows close to your body.',
          n.includes('rotational')
            ? 'Turn your palms from facing back to facing each other as you pull, then lower slowly.'
            : 'Squeeze your shoulder blades together at the top, then lower slowly.',
        ],
        cue: 'Keep your back flat and still; do not jerk the weight.',
      };
    }
    case 'externalRotation':
      return pos === 'standing'
        ? {
            moves: [
              'Raise your elbows out to the sides to shoulder height, bent at 90 degrees with forearms pointing forward.',
              'Rotate your forearms up until they point to the ceiling.',
              'Lower them slowly back to the start.',
            ],
            cue: 'Use a light weight and keep your elbows at shoulder height.',
          }
        : {
            moves: [
              'Tuck your top elbow against your side, bent at 90 degrees, with the dumbbell in front of your stomach.',
              'Rotate your forearm up toward the ceiling, keeping your elbow on your side.',
              'Lower it slowly.',
            ],
            cue: 'Use a light weight; only your forearm moves.',
          };
    case 'shoulderRaise':
      return {
        moves: [
          'Hold the dumbbells straight up above your shoulders.',
          'Keeping your arms straight, push the dumbbells further toward the ceiling by lifting your shoulder blades off the bench.',
          'Lower your shoulders back down.',
        ],
        cue: 'It is a small movement; keep your elbows locked.',
      };
    case 'wristCurl': {
      const forearms =
        pos === 'kneeling'
          ? 'on the bench with your wrists past the edge'
          : 'on your thighs with your wrists just past your knees';
      if (plan.variant === 'finger') {
        return {
          hold: holdLine({ ...plan, grip: 'underhand' }),
          moves: [
            `Rest your forearms ${forearms}.`,
            'Let the dumbbells roll down to your fingertips.',
            'Curl your fingers to roll them back up, then curl your wrists.',
          ],
          cue: 'Move slowly and use a light weight.',
        };
      }
      const palms =
        plan.grip === 'overhand'
          ? 'palms facing down'
          : plan.grip === 'neutral'
          ? 'thumbs on top'
          : 'palms facing up';
      return {
        hold:
          plan.arms === 'one' ? 'Hold a dumbbell in one hand.' : 'Hold a dumbbell in each hand.',
        moves: [
          `Rest your forearms ${forearms}, ${palms}.`,
          'Let the dumbbells lower by bending your wrists.',
          'Curl your wrists up as far as you can, then lower slowly.',
        ],
        cue: 'Only your wrists move; keep your forearms flat.',
      };
    }
    case 'forearmRotation':
      return {
        hold: holdLine({ ...plan, grip: 'default' }, 'upright by one end'),
        moves: [
          pos === 'seated'
            ? 'Rest your forearms on your thighs so the dumbbells stand up past your knees.'
            : 'Keep your upper arms by your sides and bend your elbows so your forearms point up.',
          plan.variant === 'supinate'
            ? 'Rotate your forearms to turn your palms up, letting the dumbbells tip out to the side.'
            : 'Rotate your forearms to turn your palms down, letting the dumbbells tip out to the side.',
          'Turn them back to upright slowly.',
        ],
        cue: 'Keep your elbows still; only your forearms turn.',
      };
    case 'spellCaster':
      return {
        hold: 'Hold one dumbbell with both hands beside one hip.',
        moves: [
          'Swing it up and across your body to above the opposite shoulder, turning your torso.',
          'Bring it back down to the hip and repeat, then switch sides.',
        ],
        cue: 'Keep your hips facing forward and control the swing.',
      };
    case 'sidePlankFly':
      return {
        setup: 'Lie on your side on the floor and lift into a side plank on one forearm.',
        hold: 'Hold a dumbbell in your top hand, in front of your chest.',
        moves: ['Raise it up until your arm points to the ceiling, then lower slowly.'],
        cue: 'Keep your hips lifted in a straight line from head to feet.',
      };
    case 'sideBend':
      return {
        hold: 'Hold a dumbbell in one hand at your side.',
        moves: [
          'Bend sideways toward the dumbbell.',
          'Come back up past straight, using your side muscles.',
        ],
        cue: 'Bend straight to the side, not forward.',
      };
    case 'squat': {
      const v = plan.variant;
      if (v === 'goblet') {
        return {
          hold: 'Hold one dumbbell upright against your chest with both hands.',
          moves: [
            'Sit your hips back and down until your thighs are at least parallel to the floor.',
            'Drive through your heels to stand up.',
          ],
          cue: 'Keep your chest up and your knees in line with your toes.',
        };
      }
      const squatSetup =
        v === 'toBench'
          ? 'Stand a short step in front of a bench, facing away from it, with your feet about hip-width apart.'
          : v === 'sumo'
          ? null
          : undefined;
      const hold =
        v === 'supported'
          ? 'Hold one dumbbell at your side and hold a rack or wall with your other hand for balance.'
          : v === 'sumo'
          ? 'Take a wide stance with your toes turned out and hold one dumbbell between your legs with both hands.'
          : holdLine(plan, 'at your sides');
      const moves: string[] = [];
      if (v === 'singleLeg') {
        moves.push('Stand on one leg with the other leg held straight out in front of you.');
      }
      moves.push(
        v === 'toBench'
          ? 'Sit your hips back and down until you lightly touch the bench.'
          : v === 'singleLeg'
          ? 'Sit your hips back and down on the standing leg as far as you can control.'
          : 'Sit your hips back and down until your thighs are parallel to the floor.',
        v === 'singleLeg'
          ? 'Drive through your heel to stand back up, then switch legs.'
          : 'Drive through your heels to stand back up.',
      );
      if (plan.combo === 'curl') {
        moves.push('At the top, curl the dumbbells to your shoulders, then lower them.');
      }
      return {
        setup: squatSetup,
        hold,
        moves,
        cue:
          v === 'singleLeg'
            ? 'Keep your standing knee in line with your toes.'
            : 'Keep your chest up and your knees in line with your toes.',
      };
    }
    case 'jumpSquat':
      return {
        hold: holdLine(plan, 'at your sides'),
        moves: [
          'Squat down until your thighs are about parallel to the floor.',
          'Jump up explosively, then land softly and go straight into the next squat.',
        ],
        cue: 'Use a light weight and land with soft knees.',
      };
    case 'lunge': {
      const fwd = plan.variant === 'forward';
      const moves = [
        fwd ? 'Take a big step forward with one leg.' : 'Take a big step back with one leg.',
        'Lower your hips until both knees are bent at about 90 degrees.',
        fwd
          ? 'Push off your front foot to step back to the start.'
          : 'Push through your front heel to bring your feet back together.',
      ];
      if (plan.combo === 'curl') {
        moves.splice(2, 0, 'At the bottom, curl the dumbbells to your shoulders and lower them.');
      } else if (plan.combo === 'extension') {
        moves.splice(
          2,
          0,
          'At the bottom, bend your elbows to lower the dumbbell behind your head, then straighten your arms.',
        );
      } else if (plan.combo === 'bowl') {
        moves.splice(0, 1, 'Step one leg back and across behind the other, like a bowler.');
        moves.splice(2, 0, 'Swing the dumbbells low as you lunge, then curl them as you stand.');
      }
      return {
        hold: n.includes('contralateral')
          ? 'Hold one dumbbell in the hand opposite the leg that steps forward.'
          : plan.combo === 'extension'
          ? 'Hold one dumbbell overhead with both hands.'
          : undefined,
        moves,
        cue: 'Keep your torso upright and your front knee over your ankle.',
      };
    }
    case 'splitSquat':
      return {
        moves: [
          plan.variant === 'rearFootOnBench'
            ? 'Stand a stride in front of a bench and rest the top of your back foot on it.'
            : 'Stand in a long split stance, one foot forward and one back.',
          'Lower your hips straight down until your front thigh is about parallel to the floor.',
          'Push through your front heel to rise, then switch legs after your reps.',
        ],
        cue: 'Keep your torso upright and your front knee in line with your toes.',
      };
    case 'stepUp':
      return {
        moves: [
          'Stand facing a bench and place one foot flat on top.',
          'Push through that heel to step up until your leg is straight.',
          'Step back down with control and repeat.',
        ],
        cue: 'Drive with the top leg; do not push off the floor leg.',
      };
    case 'deadlift': {
      const straight = plan.variant === 'straight';
      if (plan.variant === 'singleLeg') {
        return {
          hold: holdLine(plan, 'in front of your thighs'),
          moves: [
            'Stand on one leg with a soft bend in the knee.',
            'Hinge forward at the hips, letting your free leg rise behind you as the dumbbells lower toward the floor.',
            'Squeeze your glutes to stand back up, then switch legs after your reps.',
          ],
          cue: 'Keep your hips level and your back flat.',
        };
      }
      return {
        hold: holdLine(plan, 'in front of your thighs'),
        moves: [
          straight
            ? 'With your knees almost straight, push your hips back and lower the dumbbells down your legs until you feel a stretch in your hamstrings.'
            : 'Push your hips back and bend your knees to lower the dumbbells toward your shins.',
          'Drive your hips forward to stand back up.',
        ],
        cue: 'Keep your back flat and the dumbbells close to your legs.',
      };
    }
    case 'pullThrough':
      return {
        setup: null,
        hold: 'Take a wide stance with your toes turned out and hold one dumbbell between your legs with both hands.',
        moves: [
          'Push your hips back and let the dumbbell swing back between your legs.',
          'Drive your hips forward to stand tall and squeeze your glutes.',
        ],
        cue: 'The movement comes from your hips, not your arms.',
      };
    case 'swing':
      return {
        hold: 'Hold one dumbbell with both hands between your legs, hips pushed back.',
        moves: [
          'Drive your hips forward to swing the dumbbell up in front of you and overhead.',
          'Let it swing back down between your legs and go into the next rep.',
        ],
        cue: 'Keep your back flat and let your hips power the swing.',
      };
    case 'calfRaise':
      return pos === 'seated'
        ? {
            hold:
              plan.variant === 'oneLeg'
                ? 'Rest a dumbbell on top of one knee and hold it in place.'
                : 'Rest a dumbbell on top of each knee and hold them in place.',
            moves: [
              'Place the balls of your feet flat, or on a raised block for more range.',
              plan.variant === 'oneLeg'
                ? 'Raise that heel as high as you can.'
                : 'Raise your heels as high as you can.',
              plan.variant === 'oneLeg'
                ? 'Lower it slowly, then switch legs after your reps.'
                : 'Lower them slowly.',
            ],
            cue: 'Pause at the top of each rep.',
          }
        : {
            hold: holdLine(plan, 'at your sides'),
            moves: [
              ...(plan.variant === 'block'
                ? [
                    'Stand with the balls of your feet on a raised plate or block, heels hanging off.',
                  ]
                : plan.variant === 'oneLeg'
                ? ['Stand on one leg, holding a wall or rack with your free hand if needed.']
                : []),
              'Rise up onto your toes as high as you can.',
              'Lower your heels slowly.',
            ],
            cue: 'Pause at the top and go through the full range.',
          };
    case 'legCurl':
      return {
        hold: 'Hold a light dumbbell between your feet.',
        moves: [
          'Hold the edges of the bench and keep your hips pressed down.',
          'Bend your knees to curl the dumbbell up toward your glutes.',
          'Lower it slowly until your legs are almost straight.',
        ],
        cue: 'Squeeze your feet together so the dumbbell stays secure.',
      };
    case 'boxJump':
      return {
        setup: 'Sit on the end of a bench with your feet flat on the floor.',
        hold: 'Hold a light dumbbell in each hand at your sides.',
        moves: [
          'Stand up explosively and jump straight up.',
          'Land softly, then sit back down with control.',
        ],
        cue: 'Land with soft knees and reset before each rep.',
      };
    case 'burpee':
      return {
        setup: 'Stand with your feet about shoulder-width apart.',
        moves: [
          'Squat down and place the dumbbells on the floor in front of you.',
          'Jump or step your feet back into a push-up position, holding the dumbbells.',
          'Jump your feet back in and stand up holding the dumbbells.',
        ],
        cue: 'Keep a straight line from head to heels in the plank.',
      };
    case 'clean':
      return {
        moves: [
          'Push your hips back so the dumbbells hang just above your knees.',
          'Drive your hips forward explosively and pull the dumbbells up close to your body.',
          'Flip your elbows under and catch them at your shoulders with a slight knee bend, then stand.',
        ],
        cue: 'The power comes from your hips, not your arms.',
      };
    case 'snatch':
      return {
        setup:
          'Stand with your feet about shoulder-width apart and a dumbbell on the floor between them.',
        hold: null,
        moves: [
          'Squat down and grab the dumbbell with one hand.',
          'Drive up explosively and pull the dumbbell close to your body.',
          'Punch it straight overhead in one movement, then lower it back down. Switch hands after your reps.',
        ],
        cue: 'Lock your arm overhead and keep your core tight.',
      };
    case 'carry':
      return plan.variant === 'overhead'
        ? {
            hold: 'Hold a dumbbell in one hand.',
            moves: [
              'Press the dumbbell overhead and lock your arm.',
              'Walk forward with short steps for the set distance or time.',
              'Switch arms and repeat.',
            ],
            cue: 'Keep your ribs down and your arm straight above your shoulder.',
          }
        : {
            hold: 'Pick up a dumbbell in each hand and stand tall.',
            moves: [
              'Walk forward with short, steady steps for the set distance or time.',
              'Set them down with a straight back.',
            ],
            cue: 'Keep your shoulders back and do not lean to either side.',
          };
    case 'pushUp':
      return {
        setup: null,
        hold: null,
        moves: [
          plan.variant === 'close'
            ? 'Get into a push-up position with your hands on one dumbbell under your chest.'
            : 'Place two dumbbells on the floor and grip them, then get into a push-up position.',
          plan.variant === 'deep'
            ? 'Lower your chest below the level of the dumbbells for a deeper stretch.'
            : 'Lower your chest toward the floor, keeping your elbows close to your body.',
          'Push back up until your arms are straight.',
        ],
        cue: 'Keep your body in a straight line from head to heels.',
      };
    default:
      return {
        moves: ['Move through the full range with control.'],
        cue: 'Use a weight you can control.',
      };
  }
}

/** How-to steps for one exercise from Aneesh's list. */
export function stepsFor(name: string, setup: 'dumbbell' | 'bench'): string[] {
  const plan = planFor(name, setup);
  const n = name.toLowerCase();
  const text = patternText(plan, n);
  const lines: string[] = [];
  const setupLine = text.setup === undefined ? SETUP[plan.position] : text.setup;
  if (setupLine) {
    lines.push(setupLine);
  }
  if (n.includes('head on bench')) {
    lines.push('Rest your forehead on the end of a bench to keep your upper body still.');
  } else if (n.includes('support') && plan.position === 'bentOver') {
    lines.push('Rest your free hand on a bench for support.');
  }
  const hold = text.hold === undefined ? holdLine(plan) : text.hold;
  if (hold) {
    lines.push(singular(hold, plan.arms === 'one' ? 'one' : 'both'));
  }
  lines.push(...text.moves.map(m => singular(m, plan.arms)));
  const arms = armsLine(plan);
  if (arms && !['snatch', 'sidePlankFly', 'sideBend', 'carry', 'lunge'].includes(plan.pattern)) {
    lines.push(arms);
  }
  lines.push(singular(text.cue, plan.arms));
  return lines;
}
