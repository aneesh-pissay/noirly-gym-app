/**
 * App-wide constants. Rename the app here (display name in the UI).
 * The native app name lives in app.json / android strings.xml / iOS Info.plist.
 */
export const APP_CONFIG = {
  name: 'RepLog',
  /** Bump when the bundled exercise catalog changes so the seeder adds new entries. */
  catalogVersion: 1,
  /** SQLite file name inside the app's private storage. */
  dbName: 'replog.db',
  /** Notification channel used for the rest timer. */
  restChannelId: 'rest-timer',
} as const;
