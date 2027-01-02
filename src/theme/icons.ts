/** One icon, on a 24 x 24 grid. Ends and corners are always round. */
export type Drawing = {
  /** Closed shapes: an outline, filled in when the icon is picked. */
  body?: string;
  /** Marks on the body. They are cut out of it when it is filled. */
  inside?: string;
  line?: string;
  /** Filled, and only there when the icon is picked. */
  picked?: string;
  /** Always filled. */
  solid?: string;
  /** Line width, when it is not the usual one. */
  weight?: number;
  /** Degrees around the middle. */
  turn?: number;
};

const RING = 'M12 3.75a8.25 8.25 0 1 0 0 16.5 8.25 8.25 0 1 0 0-16.5z';

export const ICONS = {
  // Places
  today: {
    body: 'M4 11.4a2 2 0 0 1 .7-1.5l6-5.2a2 2 0 0 1 2.6 0l6 5.2a2 2 0 0 1 .7 1.5V18a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z',
    inside: 'M9.5 15.5h5',
  },
  calendar: {
    body: 'M6.5 5.5h11A2.5 2.5 0 0 1 20 8v9.5a2.5 2.5 0 0 1-2.5 2.5h-11A2.5 2.5 0 0 1 4 17.5V8a2.5 2.5 0 0 1 2.5-2.5z',
    inside: 'M8.7 13l2.3 2.3 4.3-4.5',
    line: 'M8.5 3.5v2M15.5 3.5v2',
  },
  dumbbell: {
    line: 'M8 7v10M16 7v10M8 12h8M4.5 9.5v5M19.5 9.5v5',
    picked: 'M4.5 9.5L8 7v10l-3.5-2.5zM19.5 9.5L16 7v10l3.5-2.5z',
    turn: -45,
  },
  lifter: {
    solid: 'M12 7.5a1.4 1.4 0 1 0 0 2.8 1.4 1.4 0 1 0 0-2.8z',
    line: 'M3.5 3v4M20.5 3v4M3.5 5h17M7.2 5v5L12 14l4.8-4V5M12 14v2l-3.5 5M12 16l3.5 5',
  },
  sliders: {
    body: 'M14.5 4.5a3 3 0 1 0 0 6 3 3 0 1 0 0-6zM9.5 13.5a3 3 0 1 0 0 6 3 3 0 1 0 0-6z',
    line: 'M4 7.5h7.5M17.5 7.5H20M4 16.5h2.5M12.5 16.5H20',
  },

  // Settings and facts
  level: { line: 'M6 18.5v-3M12 18.5v-7M18 18.5v-12', weight: 3.5 },
  clock: { body: RING, inside: 'M12 7.8V12l2.8 2' },
  target: { body: RING, solid: 'M12 10a2 2 0 1 0 0 4 2 2 0 1 0 0-4z' },
  muscle: {
    body: 'M7.5 4h3a1 1 0 0 1 1 1.2l-.6 2.6-1.9.7.5 4.2c1.8-2.4 5.5-2.9 8-.9 3.2 2.6 2 7.7-2.5 7.7H7.5C5 19.5 4 17.7 4.2 15.3l.9-8.3C5.3 5.2 6 4 7.5 4z',
  },
  bench: { line: 'M4 6l5 7.5h11M10.5 13.5V19M18 13.5V19' },
  /** A mat, half rolled up: only the floor is needed. */
  mat: { line: 'M21 18.5H8.5a5 5 0 1 1 5-5 2.5 2.5 0 0 1-5 0' },
  bell: {
    body: 'M5.5 16.8c1.3-1.6 1.7-3.2 1.7-6a4.8 4.8 0 0 1 9.6 0c0 2.8.4 4.4 1.7 6z',
    line: 'M12 3.8V6M10.5 20.2h3',
  },
  flame: {
    body: 'M12.5 3.5c.3 3.5 5.7 5.3 5.7 10.5a6.2 6.2 0 0 1-12.4 0c0-2.4 1.1-4.2 2.5-5.5.3 1.5.9 2.3 1.8 2.7.1-3 .6-5.6 2.4-7.7z',
  },
  buzz: {
    body: 'M9.5 4h5a1.5 1.5 0 0 1 1.5 1.5v13a1.5 1.5 0 0 1-1.5 1.5h-5A1.5 1.5 0 0 1 8 18.5v-13A1.5 1.5 0 0 1 9.5 4z',
    line: 'M4.3 9v6M19.7 9v6',
  },
  eye: {
    body: 'M3 12c2-3.8 5.2-5.8 9-5.8s7 2 9 5.8c-2 3.8-5.2 5.8-9 5.8S5 15.8 3 12z',
    solid: 'M12 10.7a1.3 1.3 0 1 0 0 2.6 1.3 1.3 0 1 0 0-2.6z',
  },
  repeat: {
    line: 'M4.5 11.5V10A2.5 2.5 0 0 1 7 7.5h12M16 4.5l3 3-3 3M19.5 12.5V14a2.5 2.5 0 0 1-2.5 2.5H5M8 13.5l-3 3 3 3',
  },
  /** The ring from the app icon, with a pause in it. */
  rest: { line: 'M12 3.75A8.25 8.25 0 1 1 3.75 12M10 9.5v5M14 9.5v5' },

  // Actions
  check: { line: 'M5 12.5l4.5 4.5L19 7.5', weight: 2.5 },
  close: { line: 'M6.5 6.5l11 11M17.5 6.5l-11 11', weight: 2.5 },
  chevron: { line: 'M9.5 6l6 6-6 6', weight: 2.5 },
  back: { line: 'M14.5 6l-6 6 6 6', weight: 2.5 },
  plus: { line: 'M12 5.5v13M5.5 12h13', weight: 2.5 },
  play: { solid: 'M8.5 6.3v11.4l9-5.7z' },
  skip: { solid: 'M6.5 7v10l7.5-5z', line: 'M18 6.5v11', weight: 2.5 },
  refresh: { line: 'M19.5 12a7.5 7.5 0 1 1-2.2-5.3L19.5 9M19.5 4.5V9H15' },
  trash: {
    body: 'M6.5 7.5h11l-.8 10.7a2 2 0 0 1-2 1.8H9.3a2 2 0 0 1-2-1.8z',
    line: 'M4.5 7.5h15M9.5 7V4.5h5V7',
  },
} as const satisfies Record<string, Drawing>;

export type IconName = keyof typeof ICONS;
