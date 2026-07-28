import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';

let hapticsEnabled = true;

export function setHapticsEnabled(enabled: boolean): void {
  hapticsEnabled = enabled;
}

export function isHapticsEnabled(): boolean {
  return hapticsEnabled;
}

export function triggerSwipeImpact(): void {
  if (!hapticsEnabled || Platform.OS === 'web') return;
  try {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  } catch (err) {
    // Graceful fallback
  }
}

export function triggerFavoriteNotification(): void {
  if (!hapticsEnabled || Platform.OS === 'web') return;
  try {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  } catch (err) {
    // Graceful fallback
  }
}

export function triggerBatchDeleteNotification(): void {
  if (!hapticsEnabled || Platform.OS === 'web') return;
  try {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  } catch (err) {
    // Graceful fallback
  }
}
