import { useEffect } from 'react';
import { PermissionsAndroid } from 'react-native';
import type { DateKey } from '@/data/dates';
import { remindersFor } from '@/data/schedule';
import NativeReminders from '@/specs/NativeReminders';
import { useSchedule } from '@/storage/schedule';

export const canRemind = NativeReminders !== null;

/** Asks for notifications if Android has not asked yet; false if the person said no. */
export async function askToRemind(): Promise<boolean> {
  if (!NativeReminders) {
    return false;
  }
  if (await NativeReminders.allowed()) {
    return true;
  }
  // Android 12 and older have no such question: there it stays off until it is changed in Settings.
  await PermissionsAndroid.request('android.permission.POST_NOTIFICATIONS');
  return NativeReminders.allowed();
}

export async function pickTime(minutes: number): Promise<number | null> {
  const picked = (await NativeReminders?.pickTime(minutes)) ?? -1;
  return picked < 0 ? null : picked;
}

/** Keeps the phone's reminders in step with the plan. */
export function useReminders(today: DateKey): void {
  const plan = useSchedule(s => s.plan);
  const history = useSchedule(s => s.history);
  useEffect(() => {
    NativeReminders?.set(JSON.stringify(remindersFor(plan, history, today)));
  }, [plan, history, today]);
}
