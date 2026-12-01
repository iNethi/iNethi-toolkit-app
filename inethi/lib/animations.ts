import { Platform } from 'react-native';
import {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  FadeInUp,
  FadeIn,
  FadeInDown,
  type BaseAnimationBuilder,
} from 'react-native-reanimated';

/**
 * Subtle scale-on-press feedback hook.
 * Returns animated style + press handlers to apply to an Animated.View wrapping a Pressable.
 */
export function useAnimatedPress(scaleTo = 0.97) {
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const onPressIn = () => {
    scale.value = withSpring(scaleTo, { damping: 15, stiffness: 300 });
  };

  const onPressOut = () => {
    scale.value = withSpring(1, { damping: 15, stiffness: 300 });
  };

  return { animatedStyle, onPressIn, onPressOut };
}

/** Screen entrance: slide up + fade in */
export const screenFadeInUp = FadeInUp.duration(400).delay(100).springify().damping(18);

/** Simple fade in for forms */
export const screenFadeIn = FadeIn.duration(350).delay(100);

/**
 * Staggered list item entrance.
 * Caps at index 8 to avoid long delays on big lists.
 */
export function staggeredFadeIn(index: number, baseDelay = 100, staggerMs = 60) {
  const capped = Math.min(index, 8);
  return FadeInDown.duration(350)
    .delay(baseDelay + capped * staggerMs)
    .springify();
}

/**
 * Returns the entering animation on native, undefined on web.
 * Web doesn't support reanimated layout animations.
 */
export function nativeEntering<T extends BaseAnimationBuilder>(animation: T): T | undefined {
  return Platform.OS === 'web' ? undefined : animation;
}
