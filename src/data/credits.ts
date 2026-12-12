/**
 * Attribution notices shown on About → Credits. These are legal notices, so they
 * are shown exactly as the licenses require and are not translated.
 * Source: the LICENSES.md, LICENSE-ASSETS and ATTRIBUTION.md files that ship
 * inside @bryllim/workout-guide.
 */
export const WORKOUT_GUIDE_CREDIT = {
  title: 'Workout Guide exercise art',
  lines: [
    'Exercise illustrations: Workout Guide by Bryl Lim (https://bryllim.com), © 2026 Bryl Lim.',
    'Licensed under Creative Commons Attribution-ShareAlike 4.0 International (CC BY-SA 4.0): https://creativecommons.org/licenses/by-sa/4.0/',
    'Seventy-six first-pose frames are rasterized adaptations of artwork from Everkinetic (https://github.com/everkinetic/data), licensed under CC BY-SA 4.0. Workout Guide placed the source artwork on a transparent 512 × 512 canvas, recolored it for monochrome display and exported it as optimized PNG.',
    'Changes made by this app: none. The frames are shown unmodified on a light card; the app only plays the three frames in sequence.',
    'Workout Guide source code and documentation are licensed under the MIT License, © 2026 Bryl Lim.',
  ],
  links: [
    { label: 'Workout Guide', url: 'https://github.com/bryllim/workout-guide' },
    { label: 'CC BY-SA 4.0', url: 'https://creativecommons.org/licenses/by-sa/4.0/' },
    { label: 'Everkinetic', url: 'https://github.com/everkinetic/data' },
  ],
} as const;
