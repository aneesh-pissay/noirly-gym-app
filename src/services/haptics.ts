import HapticFeedback from 'react-native-haptic-feedback';

const options = { enableVibrateFallback: true, ignoreAndroidSystemSettings: false };

export const haptics = {
  tick: () => HapticFeedback.trigger('impactLight', options),
  success: () => HapticFeedback.trigger('notificationSuccess', options),
  record: () => HapticFeedback.trigger('impactHeavy', options),
  timerDone: () => HapticFeedback.trigger('notificationWarning', options),
};
