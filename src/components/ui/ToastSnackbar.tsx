import { useEffect } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { triggerSwipeImpact } from '../../services/hapticsService';

interface ToastSnackbarProps {
  visible: boolean;
  message: string;
  actionText?: string;
  onAction?: () => void;
  onDismiss: () => void;
  durationMs?: number;
}

export function ToastSnackbar({
  visible,
  message,
  actionText = 'Undo',
  onAction,
  onDismiss,
  durationMs = 4000,
}: ToastSnackbarProps) {
  const translateY = useSharedValue(100);
  const opacity = useSharedValue(0);
  const progressWidth = useSharedValue(100);

  useEffect(() => {
    if (visible) {
      translateY.value = withTiming(0, { duration: 250 });
      opacity.value = withTiming(1, { duration: 250 });
      progressWidth.value = 100;
      progressWidth.value = withTiming(0, { duration: durationMs });

      const timer = setTimeout(() => {
        handleDismiss();
      }, durationMs);

      return () => clearTimeout(timer);
    } else {
      translateY.value = withTiming(100, { duration: 200 });
      opacity.value = withTiming(0, { duration: 200 });
    }
  }, [visible, durationMs]);

  const handleDismiss = () => {
    translateY.value = withTiming(100, { duration: 200 }, () => {
      opacity.value = 0;
    });
    onDismiss();
  };

  const handleActionClick = () => {
    triggerSwipeImpact();
    if (onAction) {
      onAction();
    }
    handleDismiss();
  };

  const animatedContainerStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
    opacity: opacity.value,
  }));

  const animatedProgressStyle = useAnimatedStyle(() => ({
    width: `${progressWidth.value}%`,
  }));

  if (!visible) return null;

  return (
    <Animated.View style={[styles.toastContainer, animatedContainerStyle]}>
      <View style={styles.toastContent}>
        <Text style={styles.toastMessage} numberOfLines={1}>
          {message}
        </Text>

        {onAction && (
          <Pressable
            style={({ pressed }) => [styles.actionButton, pressed && styles.pressed]}
            onPress={handleActionClick}
            accessibilityRole="button"
            accessibilityLabel={actionText}
          >
            <Text style={styles.actionText}>{actionText}</Text>
          </Pressable>
        )}
      </View>

      {/* Auto-Dismiss Progress Bar */}
      <View style={styles.progressBackground}>
        <Animated.View style={[styles.progressFill, animatedProgressStyle]} />
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  toastContainer: {
    position: 'absolute',
    bottom: 90,
    left: 16,
    right: 16,
    backgroundColor: '#1E293B',
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#334155',
    elevation: 8,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 10,
    zIndex: 100,
  },
  toastContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    paddingVertical: 14,
  },
  toastMessage: {
    color: '#F8FAFC',
    fontSize: 14,
    fontWeight: '600',
    flex: 1,
    marginRight: 12,
  },
  actionButton: {
    backgroundColor: '#0EA5E9',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 10,
  },
  actionText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
  progressBackground: {
    height: 3,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    width: '100%',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#38BDF8',
  },
  pressed: {
    opacity: 0.8,
  },
});
