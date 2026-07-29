import { StyleSheet, Text, View } from 'react-native';
import Animated, { SharedValue, useAnimatedStyle } from 'react-native-reanimated';

interface SwipeOverlayProps {
  translateX: SharedValue<number>;
  threshold: number;
}

export function SwipeOverlay({ translateX, threshold }: SwipeOverlayProps) {
  const keepGlowStyle = useAnimatedStyle(() => {
    const opacity = Math.min(0.3, Math.max(0, (translateX.value / (threshold * 0.7)) * 0.3));
    return { opacity };
  });

  const trashGlowStyle = useAnimatedStyle(() => {
    const opacity = Math.min(0.3, Math.max(0, (-translateX.value / (threshold * 0.7)) * 0.3));
    return { opacity };
  });

  const keepStyle = useAnimatedStyle(() => {
    const opacity = Math.min(1, Math.max(0, translateX.value / (threshold * 0.7)));
    return {
      opacity,
      transform: [{ rotate: '-15deg' }],
    };
  });

  const trashStyle = useAnimatedStyle(() => {
    const opacity = Math.min(1, Math.max(0, -translateX.value / (threshold * 0.7)));
    return {
      opacity,
      transform: [{ rotate: '15deg' }],
    };
  });

  return (
    <View style={styles.container} pointerEvents="none">
      {/* Green glow for Keep */}
      <Animated.View style={[styles.glowOverlay, styles.keepGlow, keepGlowStyle]} />

      {/* Red glow for Trash */}
      <Animated.View style={[styles.glowOverlay, styles.trashGlow, trashGlowStyle]} />

      <Animated.View style={[styles.stamp, styles.keepStamp, keepStyle]}>
        <Text style={styles.keepText}>KEEP</Text>
      </Animated.View>

      <Animated.View style={[styles.stamp, styles.trashStamp, trashStyle]}>
        <Text style={styles.trashText}>TRASH</Text>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  stamp: {
    position: 'absolute',
    borderWidth: 4,
    borderRadius: 16,
    paddingHorizontal: 24,
    paddingVertical: 12,
  },
  keepStamp: {
    top: 40,
    left: 40,
    borderColor: '#22C55E',
    backgroundColor: 'rgba(34, 197, 94, 0.15)',
  },
  keepText: {
    color: '#22C55E',
    fontSize: 32,
    fontWeight: '900',
    letterSpacing: 2,
  },
  trashStamp: {
    top: 40,
    right: 40,
    borderColor: '#EF4444',
    backgroundColor: 'rgba(239, 68, 68, 0.15)',
  },
  trashText: {
    color: '#EF4444',
    fontSize: 32,
    fontWeight: '900',
    letterSpacing: 2,
  },
  glowOverlay: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: 24,
  },
  keepGlow: {
    backgroundColor: '#10B981',
  },
  trashGlow: {
    backgroundColor: '#EF4444',
  },
});
