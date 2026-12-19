import { useEffect, type ReactNode } from 'react';
import { StyleSheet, View, type ColorValue } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { AppText } from '@/components/ui/app-text';
import { Colors, Radius, Spacing } from '@/constants/theme';

import { WORKING_MS, type StepPhase } from '../hooks/useStepPhase';

type Props = {
  phase: StepPhase;
  before: ReactNode;
  after: ReactNode;
  lineColor: ColorValue;
};

/** Text block: a line moves down and turns the "before" text above it into the "after" one. */
export function ScanText({ phase, before, after, lineColor }: Props) {
  const height = useSharedValue(0);
  const progress = useSharedValue(0);
  const working = phase === 'working';

  useEffect(() => {
    if (working) progress.value = withTiming(1, { duration: WORKING_MS, easing: Easing.linear });
  }, [progress, working]);

  const windowStyle = useAnimatedStyle(() => ({ height: progress.value * height.value }));
  const lineStyle = useAnimatedStyle(() => ({ transform: [{ translateY: progress.value * height.value }] }));

  return (
    <View
      onLayout={(event) => {
        height.value = event.nativeEvent.layout.height;
      }}
      style={styles.card}>
      <AppText style={styles.text}>{phase === 'after' ? after : before}</AppText>
      {working && (
        <View accessibilityElementsHidden style={StyleSheet.absoluteFill}>
          <Animated.View style={[styles.window, windowStyle]}>
            <AppText style={[styles.text, styles.windowText]}>{after}</AppText>
          </Animated.View>
          <Animated.View style={[styles.line, { backgroundColor: lineColor }, lineStyle]} />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { marginTop: Spacing.lg, borderRadius: Radius.xl, backgroundColor: Colors.surface, overflow: 'hidden' },
  text: { paddingVertical: 14, paddingHorizontal: Spacing.lg, lineHeight: 23 },
  // Opaque: covers the "before" text under it
  window: { position: 'absolute', top: 0, left: 0, right: 0, backgroundColor: Colors.surface, overflow: 'hidden' },
  windowText: { position: 'absolute', top: 0, left: 0, right: 0 },
  line: { position: 'absolute', top: -1, left: Spacing.sm, right: Spacing.sm, height: 2, borderRadius: Radius.pill },
});
