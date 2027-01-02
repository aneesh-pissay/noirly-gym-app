/** Design tokens. The reasons are in MOBILE-DESIGN.md. */

export type Colors = {
  /** The page, a little deeper than the cards on it. */
  background: string;
  /** Cards. The exercise videos' background, as phones show it, so he has no box around him. */
  surface: string;
  /** Quiet buttons, switches and picture tiles on a card. */
  raised: string;
  line: string;
  text: string;
  muted: string;
  /** Only behind dark words: the main action. */
  accent: string;
  /** The same gold, dark enough in light mode to be seen as a line: rings and finished days. */
  progress: string;
  /** The cards' one shadow. Dark mode shows depth by colour alone. */
  shadow: string;
  /** Trained muscles on the body figure. */
  muscle: string;
  /** The body figure itself. */
  body: string;
  onAccent: string;
};

export const dark: Colors = {
  background: '#121114',
  surface: '#1D1B1F',
  raised: '#2C2A2F',
  line: '#3B383F',
  text: '#F2F0F3',
  muted: '#ABA7AF',
  accent: '#FFE66D',
  progress: '#FFE66D',
  shadow: '0px 0px 0px rgba(0, 0, 0, 0)',
  muscle: '#FFE66D',
  body: '#3B383F',
  onAccent: '#1D1B1F',
};

export const light: Colors = {
  background: '#ECEAF1',
  surface: '#F8F6FA',
  raised: '#E0DDE5',
  line: '#D6D3D9',
  text: '#1D1B1F',
  muted: '#5C5861',
  accent: '#FFE66D',
  progress: '#B08400',
  shadow: '0px 6px 16px rgba(29, 27, 31, 0.10)',
  muscle: '#C99700',
  body: '#D6D3D9',
  onAccent: '#1D1B1F',
};

/** Beside every card, and inside it. */
export const GUTTER = 16;
/** Between cards. */
export const GAP = 12;
export const CARD = 20;
/** Buttons, switches and pictures. */
export const RADIUS = 14;
export const THUMB = 72;
export const TOUCH = 48;

export const SANS = 'HankenGrotesk-Regular';
export const SANS_MEDIUM = 'HankenGrotesk-Medium';

export const type = {
  display: { fontFamily: SANS_MEDIUM, fontSize: 32, lineHeight: 37, letterSpacing: -0.8 },
  title: { fontFamily: SANS_MEDIUM, fontSize: 18, lineHeight: 24, letterSpacing: -0.2 },
  body: { fontFamily: SANS, fontSize: 16, lineHeight: 24 },
  strong: { fontFamily: SANS_MEDIUM, fontSize: 16, lineHeight: 24 },
  caption: { fontFamily: SANS, fontSize: 14, lineHeight: 20 },
  number: { fontFamily: SANS_MEDIUM, fontSize: 28, lineHeight: 34, letterSpacing: -0.6 },
  timer: { fontFamily: SANS_MEDIUM, fontSize: 60, lineHeight: 66, letterSpacing: -2 },
} as const;
