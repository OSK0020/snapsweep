import { Image } from 'expo-image';
import { useEffect } from 'react';
import { Dimensions, StyleSheet, Text, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  interpolate,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { triggerFavoriteNotification, triggerSwipeImpact } from '../../services/hapticsService';
import { useSwipeStore } from '../../store/useSwipeStore';
import { PhotoAsset } from '../../types/photo';
import { PhotoCard } from './PhotoCard';
import { SwipeOverlay } from './SwipeOverlay';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
// Ultra-sensitive thresholds: low distance (12%) and low velocity (200) for instant swipe response
const SWIPE_THRESHOLD = SCREEN_WIDTH * 0.12;
const VELOCITY_THRESHOLD = 200;

interface CardStackProps {
  assets: PhotoAsset[];
  currentIndex: number;
}

export function CardStack({ assets, currentIndex }: CardStackProps) {
  const { swipeRight, swipeLeft, toggleFavorite } = useSwipeStore();

  const translateX = useSharedValue(0);
  const translateY = useSharedValue(0);
  const heartOpacity = useSharedValue(0);

  const topCard = assets[currentIndex];
  const peekCard1 = assets[currentIndex + 1];
  const peekCard2 = assets[currentIndex + 2];

  // Prefetch images for the next 2-3 peek cards
  useEffect(() => {
    const toPrefetch = [
      assets[currentIndex + 1],
      assets[currentIndex + 2],
      assets[currentIndex + 3],
    ].filter(Boolean);
    toPrefetch.forEach((asset) => {
      if (asset?.uri) {
        Image.prefetch(asset.uri);
      }
    });
  }, [currentIndex, assets]);

  const handleSwipeComplete = (direction: 'right' | 'left') => {
    'worklet';
    if (!topCard) return;
    runOnJS(triggerSwipeImpact)();
    if (direction === 'right') {
      runOnJS(swipeRight)(topCard);
    } else {
      runOnJS(swipeLeft)(topCard);
    }
    translateX.value = 0;
    translateY.value = 0;
  };

  const panGesture = Gesture.Pan()
    .activeOffsetX([-10, 10])
    .onUpdate((event) => {
      translateX.value = event.translationX;
      translateY.value = event.translationY;
    })
    .onEnd((event) => {
      const isRightSwipe =
        translateX.value > SWIPE_THRESHOLD || event.velocityX > VELOCITY_THRESHOLD;
      const isLeftSwipe =
        translateX.value < -SWIPE_THRESHOLD || event.velocityX < -VELOCITY_THRESHOLD;

      const springConfig = { damping: 14, mass: 0.5, stiffness: 160, velocity: event.velocityX };

      if (isRightSwipe) {
        translateX.value = withSpring(SCREEN_WIDTH * 1.5, springConfig, () => {
          handleSwipeComplete('right');
        });
      } else if (isLeftSwipe) {
        translateX.value = withSpring(-SCREEN_WIDTH * 1.5, springConfig, () => {
          handleSwipeComplete('left');
        });
      } else {
        translateX.value = withSpring(0, { damping: 16, mass: 0.6, stiffness: 140 });
        translateY.value = withSpring(0, { damping: 16, mass: 0.6, stiffness: 140 });
      }
    });

  const doubleTapGesture = Gesture.Tap()
    .numberOfTaps(2)
    .onEnd(() => {
      if (!topCard) return;
      runOnJS(triggerFavoriteNotification)();
      heartOpacity.value = withSpring(1, {}, () => {
        heartOpacity.value = withSpring(0);
      });
      runOnJS(toggleFavorite)(topCard);
    });

  const composedGesture = Gesture.Exclusive(doubleTapGesture, panGesture);

  const animatedTopCardStyle = useAnimatedStyle(() => {
    const rotate = interpolate(
      translateX.value,
      [-SCREEN_WIDTH / 2, 0, SCREEN_WIDTH / 2],
      [-15, 0, 15],
    );

    return {
      transform: [
        { translateX: translateX.value },
        { translateY: translateY.value },
        { rotate: `${rotate}deg` },
      ],
    };
  });

  const heartStyle = useAnimatedStyle(() => ({
    opacity: heartOpacity.value,
    transform: [{ scale: interpolate(heartOpacity.value, [0, 1], [0.5, 1.3]) }],
  }));

  if (!topCard) return null;

  return (
    <View style={styles.container}>
      {/* Peek Card 2 */}
      {peekCard2 && (
        <View style={[styles.cardWrapper, styles.peekCard2]}>
          <PhotoCard asset={peekCard2} />
        </View>
      )}

      {/* Peek Card 1 */}
      {peekCard1 && (
        <View style={[styles.cardWrapper, styles.peekCard1]}>
          <PhotoCard asset={peekCard1} />
        </View>
      )}

      {/* Top Interactive Card */}
      <GestureDetector gesture={composedGesture}>
        <Animated.View style={[styles.cardWrapper, animatedTopCardStyle]}>
          <PhotoCard asset={topCard} />
          <SwipeOverlay translateX={translateX} threshold={SWIPE_THRESHOLD} />

          {/* Heart burst overlay for double tap favorite */}
          <Animated.View style={[styles.heartOverlay, heartStyle]} pointerEvents="none">
            <Text style={styles.heartIcon}>💖</Text>
          </Animated.View>
        </Animated.View>
      </GestureDetector>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
  },
  cardWrapper: {
    width: SCREEN_WIDTH - 32,
    height: '92%',
    position: 'absolute',
  },
  peekCard1: {
    transform: [{ scale: 0.94 }, { translateY: 12 }],
    opacity: 0.9,
  },
  peekCard2: {
    transform: [{ scale: 0.88 }, { translateY: 24 }],
    opacity: 0.75,
  },
  heartOverlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 20,
  },
  heartIcon: {
    fontSize: 90,
  },
});
