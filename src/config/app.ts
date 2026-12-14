/**
 * App-wide constants. Rename the app here (display name in the UI).
 * The native app name lives in app.json / android strings.xml / iOS Info.plist.
 */
export const APP_CONFIG = {
  name: 'Noirly Gym',
  /** Bump when the exercise list changes so the seeder adds, updates and prunes entries. */
  catalogVersion: 2,
  /** SQLite file name inside the app's private storage. */
  dbName: 'noirly-gym.db',
  /** Notification channel used for the rest timer. */
  restChannelId: 'rest-timer',
} as const;
