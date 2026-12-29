import HapticFeedback from 'react-native-haptic-feedback';
import { useSettings } from '@/storage/settings';

const options = { enableVibrateFallback: true, ignoreAndroidSystemSettings: false };

const trigger = (kind: Parameters<typeof HapticFeedback.trigger>[0]) => {
  if (useSettings.getState().vibration) {
    HapticFeedback.trigger(kind, options);
  }
};

export const haptics = {
  tick: () => trigger('impactLight'),
  success: () => trigger('notificationSuccess'),
  timerDone: () => trigger('notificationWarning'),
};
