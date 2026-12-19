/**
 * Rest-timer notifications. A local notification is scheduled for the moment the
 * rest ends, so it fires even when the app is in the background or the phone is locked.
 *
 * Library: react-native-notify-kit (maintained, API-compatible fork of Notifee;
 * see docs/decisions.md for why it replaces @notifee/react-native).
 */
import notifee, {
  AlarmType,
  AndroidImportance,
  AndroidNotificationSetting,
  AuthorizationStatus,
  TriggerType,
} from 'react-native-notify-kit';
import { Platform } from 'react-native';
import { APP_CONFIG } from '@/config/app';

const REST_NOTIFICATION_ID = 'rest-timer';
let channelReady = false;

async function ensureChannel(name: string) {
  if (channelReady || Platform.OS !== 'android') {
    return;
  }
  await notifee.createChannel({
    id: APP_CONFIG.restChannelId,
    name,
    importance: AndroidImportance.HIGH,
    vibration: true,
    vibrationPattern: [300, 400, 300, 400],
    sound: 'default',
  });
  channelReady = true;
}

/** Asks for notification permission (Android 13+ / iOS). Returns true when allowed. */
export async function requestNotificationPermission(): Promise<boolean> {
  try {
    const settings = await notifee.requestPermission();
    return settings.authorizationStatus >= AuthorizationStatus.AUTHORIZED;
  } catch {
    return false;
  }
}

/** True when Android lets us schedule exact alarms (Android 12+ setting). */
export async function canScheduleExact(): Promise<boolean> {
  if (Platform.OS !== 'android') {
    return true;
  }
  try {
    const s = await notifee.getNotificationSettings();
    return s.android.alarm === AndroidNotificationSetting.ENABLED;
  } catch {
    return false;
  }
}

export async function openExactAlarmSettings(): Promise<void> {
  await notifee.openAlarmPermissionSettings();
}

export async function scheduleRestDone(
  endsAt: number,
  text: { channelName: string; title: string; body: string },
): Promise<void> {
  try {
    await ensureChannel(text.channelName);
    const exact = await canScheduleExact();
    await notifee.createTriggerNotification(
      {
        id: REST_NOTIFICATION_ID,
        title: text.title,
        body: text.body,
        android: {
          channelId: APP_CONFIG.restChannelId,
          pressAction: { id: 'default' },
          smallIcon: 'ic_launcher',
          category: undefined,
        },
        ios: { sound: 'default' },
      },
      {
        type: TriggerType.TIMESTAMP,
        timestamp: Math.max(endsAt, Date.now() + 1000),
        alarmManager: {
          type: exact
            ? AlarmType.SET_EXACT_AND_ALLOW_WHILE_IDLE
            : AlarmType.SET_AND_ALLOW_WHILE_IDLE,
        },
      },
    );
  } catch (e) {
    // A failed schedule must never break logging; the on-screen timer still runs.
    console.warn('Rest notification not scheduled', e);
  }
}

export async function cancelRestDone(): Promise<void> {
  try {
    await notifee.cancelTriggerNotification(REST_NOTIFICATION_ID);
    await notifee.cancelNotification(REST_NOTIFICATION_ID);
  } catch {
    // ignore
  }
}
