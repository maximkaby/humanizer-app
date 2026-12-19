import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  cancelAnimation,
  interpolate,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

import { Colors, Radius } from '@/constants/theme';
import { useTranslation } from '@/hooks/use-translation';

const TRACK_WIDTH = 96;
const SEGMENT_WIDTH = TRACK_WIDTH * 0.4;

/** Thin indeterminate bar: a short segment slides along the track. Still under Reduce Motion. */
export function LoadingBar() {
  const { t } = useTranslation();
  const reduceMotion = useReducedMotion();
  const progress = useSharedValue(0.5);

  useEffect(() => {
    if (reduceMotion) return;
    progress.value = 0;
    progress.value = withRepeat(withTiming(1, { duration: 1400, easing: Easing.inOut(Easing.ease) }), -1);
    return () => cancelAnimation(progress);
  }, [progress, reduceMotion]);

  const segmentStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: interpolate(progress.value, [0, 1], [-SEGMENT_WIDTH, TRACK_WIDTH]) }],
  }));

  return (
    <View accessibilityRole="progressbar" accessibilityLabel={t('launch.loading')} style={styles.track}>
      <Animated.View style={[styles.segment, segmentStyle]} />
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    width: TRACK_WIDTH,
    height: 4,
    borderRadius: Radius.pill,
    backgroundColor: Colors.track,
    overflow: 'hidden',
  },
  segment: { width: SEGMENT_WIDTH, height: 4, borderRadius: Radius.pill, backgroundColor: Colors.accent },
});
