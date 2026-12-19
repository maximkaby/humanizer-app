import { useEffect, useState } from 'react';
import { StyleSheet } from 'react-native';
import Animated, { FadeOut } from 'react-native-reanimated';

import { LaunchScreen } from './LaunchScreen';

// Counted from when the JS bundle loads, so a slow store restore is not added on top
const LAUNCHED_AT = Date.now();
const MIN_VISIBLE_MS = 2500;

/** Launch screen over the app: fades out and unmounts once MIN_VISIBLE_MS have passed since launch. */
export function LaunchOverlay() {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setVisible(false), Math.max(0, MIN_VISIBLE_MS - (Date.now() - LAUNCHED_AT)));
    return () => clearTimeout(timer);
  }, []);

  if (!visible) return null;
  return (
    <Animated.View exiting={FadeOut.duration(300)} style={styles.overlay}>
      <LaunchScreen />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  overlay: { ...StyleSheet.absoluteFill, zIndex: 1 },
});
