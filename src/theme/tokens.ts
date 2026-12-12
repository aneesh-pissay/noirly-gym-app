/**
 * Design tokens. One accent colour; dark theme by default.
 * Text on the accent always uses `onAccent` (near-black) for contrast in both themes.
 */
export const ACCENT = '#C6F432';

/**
 * Card behind workout-guide art, the same in both themes. Every workout-guide frame is white
 * line art on a transparent background, so it needs a dark card to be visible; the art itself
 * is shown unmodified.
 */
export const ART_CARD = '#1F231C';
export const ART_CARD_BORDER = '#3A4033';

export type ColorTokens = {
  background: string;
  surface: string;
  surfaceRaised: string;
  border: string;
  text: string;
  textMuted: string;
  textFaint: string;
  accent: string;
  onAccent: string;
  /** Accent-coloured text that stays readable on `background`. */
  accentText: string;
  danger: string;
  success: string;
  warning: string;
  bodyBase: string;
  bodyOutline: string;
  overlay: string;
};

export const darkColors: ColorTokens = {
  background: '#0E0F0C',
  surface: '#181A15',
  surfaceRaised: '#22251E',
  border: '#33372D',
  text: '#F2F3EE',
  textMuted: '#B4B8AA',
  textFaint: '#8A8F80',
  accent: ACCENT,
  onAccent: '#11140A',
  accentText: ACCENT,
  danger: '#FF6B5E',
  success: '#7BE08A',
  warning: '#FFC857',
  bodyBase: '#2C3027',
  bodyOutline: '#4A5042',
  overlay: 'rgba(0,0,0,0.6)',
};

export const lightColors: ColorTokens = {
  background: '#F7F7F4',
  surface: '#FFFFFF',
  surfaceRaised: '#EEEFEA',
  border: '#D9DBD2',
  text: '#15170F',
  textMuted: '#4F5446',
  textFaint: '#6B7060',
  accent: ACCENT,
  onAccent: '#11140A',
  // Lime on white fails contrast, so accent-coloured text uses a deep olive.
  accentText: '#4D6B00',
  danger: '#C62828',
  success: '#2E7D32',
  warning: '#9A6700',
  bodyBase: '#DDE0D5',
  bodyOutline: '#A9AE9E',
  overlay: 'rgba(0,0,0,0.4)',
};

export const spacing = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 } as const;
export const radius = { sm: 8, md: 12, lg: 18, pill: 999 } as const;

/** Minimum tap target (dp) on workout screens. */
export const TAP_TARGET = 48;

export const typography = {
  display: { fontSize: 32, fontWeight: '800' as const, lineHeight: 38 },
  title: { fontSize: 22, fontWeight: '700' as const, lineHeight: 28 },
  heading: { fontSize: 17, fontWeight: '700' as const, lineHeight: 22 },
  body: { fontSize: 15, fontWeight: '400' as const, lineHeight: 21 },
  bodyStrong: { fontSize: 15, fontWeight: '600' as const, lineHeight: 21 },
  caption: { fontSize: 13, fontWeight: '400' as const, lineHeight: 18 },
  label: { fontSize: 12, fontWeight: '700' as const, lineHeight: 16, letterSpacing: 0.6 },
  number: { fontSize: 20, fontWeight: '700' as const, lineHeight: 24 },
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
