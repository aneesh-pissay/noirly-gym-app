/**
 * Noirly design tokens (gold theme), ported from the Noirly design system used by Noirly Tutor
 * and @noirly-dev/ui. One graphite ramp; the gold accent marks "where you are" (the primary
 * action, the current set or exercise, the active tab) and nothing else in the chrome.
 * Completed, selected and progress states stay neutral. Dark is the default.
 */

/**
 * Card behind workout-guide art, the same in both themes. Every workout-guide frame is white
 * line art on a transparent background, so it needs a dark card to be visible; the art itself
 * is shown unmodified.
 */
export const ART_CARD = '#1C1C1E';
export const ART_CARD_BORDER = '#333336';

/**
 * Bundled static font faces. Android matches these to the file names in
 * android/app/src/main/assets/fonts; iOS matches the PostScript names, which are the same.
 */
export const fonts = {
  display: 'Fraunces72pt-Regular',
  displayMedium: 'Fraunces72pt-Medium',
  sans: 'HankenGrotesk-Regular',
  sansMedium: 'HankenGrotesk-Medium',
  mono: 'JetBrainsMono-Regular',
  monoMedium: 'JetBrainsMono-Medium',
} as const;

export type ColorTokens = {
  /** Page background. */
  background: string;
  /** Deepest step, used behind the tab bar. */
  backgroundDeep: string;
  /** Cards. */
  surface: string;
  /** Raised: inputs, active rows, neutral fills. */
  surfaceRaised: string;
  /** Tracks: progress, steppers, unselected switches. */
  surfaceTrack: string;
  /** Solid hairline for borders and rules. */
  border: string;
  /** Stronger hairline for selected neutral controls. */
  borderStrong: string;
  text: string;
  /** Body copy and secondary labels. */
  textMuted: string;
  /** Meta, captions and icons. */
  textFaint: string;
  accent: string;
  /** Text and icons on an accent fill. */
  onAccent: string;
  /** Accent-coloured text that stays readable on `background`. */
  accentText: string;
  /** Accent at low opacity, for the current-item wash. */
  accentSoft: string;
  danger: string;
  success: string;
  warning: string;
  bodyBase: string;
  bodyOutline: string;
  overlay: string;
};

export const darkColors: ColorTokens = {
  background: '#141415',
  backgroundDeep: '#0F0F10',
  surface: '#19191B',
  surfaceRaised: '#232325',
  surfaceTrack: '#2B2B2E',
  border: '#28282A',
  borderStrong: '#3A3A3D',
  text: '#EDEDED',
  textMuted: '#A1A1A6',
  textFaint: '#8A8A90',
  accent: '#FFE66D',
  onAccent: '#1A1600',
  accentText: '#FFE66D',
  accentSoft: 'rgba(255,230,109,0.14)',
  danger: '#F87171',
  success: '#7DD3A8',
  warning: '#E8A87C',
  bodyBase: '#2B2B2E',
  bodyOutline: '#45454A',
  overlay: 'rgba(0,0,0,0.6)',
};

export const lightColors: ColorTokens = {
  background: '#FAFAFA',
  backgroundDeep: '#F4F4F5',
  surface: '#FFFFFF',
  surfaceRaised: '#F4F4F5',
  surfaceTrack: '#ECECEE',
  border: '#E4E4E7',
  borderStrong: '#CFCFD3',
  text: '#171717',
  textMuted: '#525252',
  textFaint: '#6B6B6B',
  accent: '#7A5E00',
  onAccent: '#FFFFFF',
  accentText: '#7A5E00',
  accentSoft: 'rgba(122,94,0,0.10)',
  danger: '#DC2626',
  success: '#0A7A45',
  warning: '#A65F00',
  bodyBase: '#E4E4E7',
  bodyOutline: '#B4B4B8',
  overlay: 'rgba(0,0,0,0.4)',
};

export const spacing = { xxs: 2, xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 } as const;
/** Buttons and inputs 10, chips 8, cards 16, sheets 20. */
export const radius = { xs: 4, sm: 8, md: 10, lg: 16, xl: 20, pill: 999 } as const;

/** Minimum tap target (dp). */
export const TAP_TARGET = 48;

/** Motion: one curve, short durations. */
export const motion = { fast: 160, base: 280 } as const;

/**
 * Type scale. Fraunces for page titles and big figures, Hanken Grotesk for everything read or
 * pressed, JetBrains Mono for numbers and meta. Weights stay at 400 and 500 (separate faces).
 */
export const typography = {
  display: { fontFamily: fonts.displayMedium, fontSize: 34, lineHeight: 38, letterSpacing: -0.9 },
  title: { fontFamily: fonts.displayMedium, fontSize: 26, lineHeight: 31, letterSpacing: -0.6 },
  heading: { fontFamily: fonts.sansMedium, fontSize: 17, lineHeight: 23, letterSpacing: -0.2 },
  body: { fontFamily: fonts.sans, fontSize: 16, lineHeight: 24 },
  bodyStrong: { fontFamily: fonts.sansMedium, fontSize: 16, lineHeight: 24 },
  caption: { fontFamily: fonts.sans, fontSize: 14, lineHeight: 20 },
  /** Small sentence-case label above a group. */
  label: { fontFamily: fonts.sansMedium, fontSize: 13, lineHeight: 18 },
  /** Mono meta: counts, timestamps, units. */
  meta: { fontFamily: fonts.mono, fontSize: 12, lineHeight: 16, letterSpacing: 0.2 },
  /** Tabular figures: weights, reps, times. */
  number: { fontFamily: fonts.monoMedium, fontSize: 20, lineHeight: 26, letterSpacing: -0.3 },
  /** Big Fraunces figure for stat tiles. */
  stat: { fontFamily: fonts.displayMedium, fontSize: 28, lineHeight: 32, letterSpacing: -0.8 },
};

export type Theme = {
  dark: boolean;
  colors: ColorTokens;
  spacing: typeof spacing;
  radius: typeof radius;
  typography: typeof typography;
};

export const darkTheme: Theme = { dark: true, colors: darkColors, spacing, radius, typography };
export const lightTheme: Theme = { dark: false, colors: lightColors, spacing, radius, typography };
