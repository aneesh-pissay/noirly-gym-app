/** Design tokens. The reasons are in MOBILE-DESIGN.md. */

/** What the exercise videos' background looks like on screen; the dark page uses the same colour. */
export const STAGE = '#1D1B1F';

export type Colors = {
  background: string;
  raised: string;
  line: string;
  text: string;
  muted: string;
  accent: string;
  onAccent: string;
};

export const dark: Colors = {
  background: STAGE,
  raised: '#2C2A2F',
  line: '#3B383F',
  text: '#F2F0F3',
  muted: '#ABA7AF',
  accent: '#FFE66D',
  onAccent: '#1D1B1F',
};

export const light: Colors = {
  background: '#F8F7F9',
  raised: '#E9E7EB',
  line: '#D6D3D9',
  text: '#1D1B1F',
  muted: '#625E67',
  accent: '#FFE66D',
  onAccent: '#1D1B1F',
};

/** Side padding of every screen. */
export const GUTTER = 20;
export const RADIUS = 12;
export const TOUCH = 48;

export const SANS = 'HankenGrotesk-Regular';
export const SANS_MEDIUM = 'HankenGrotesk-Medium';

export const type = {
  display: { fontFamily: SANS_MEDIUM, fontSize: 32, lineHeight: 37, letterSpacing: -0.8 },
  title: { fontFamily: SANS_MEDIUM, fontSize: 18, lineHeight: 24, letterSpacing: -0.2 },
  body: { fontFamily: SANS, fontSize: 16, lineHeight: 24 },
  strong: { fontFamily: SANS_MEDIUM, fontSize: 16, lineHeight: 24 },
  caption: { fontFamily: SANS, fontSize: 14, lineHeight: 20 },
  timer: { fontFamily: SANS_MEDIUM, fontSize: 72, lineHeight: 78, letterSpacing: -2 },
} as const;
