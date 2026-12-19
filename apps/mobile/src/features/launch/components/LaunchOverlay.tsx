import * as SplashScreen from 'expo-splash-screen';
import { useEffect, useState, useSyncExternalStore } from 'react';
import { StyleSheet } from 'react-native';
import Animated, { FadeOut } from 'react-native-reanimated';

import { persistor } from '@/store';

import { LaunchScreen } from './LaunchScreen';

// Counted from when the JS bundle loads
const LAUNCHED_AT = Date.now();
const MIN_VISIBLE_MS = 2500;

const isStoreLoaded = () => persistor.getState().bootstrapped;

/** Launch screen over the app from the first frame: fades out once the store is loaded and MIN_VISIBLE_MS have passed. */
export function LaunchOverlay() {
  const storeLoaded = useSyncExternalStore(persistor.subscribe, isStoreLoaded);
  const [minTimePassed, setMinTimePassed] = useState(false);

  useEffect(() => {
    SplashScreen.hide();
    const timer = setTimeout(() => setMinTimePassed(true), Math.max(0, MIN_VISIBLE_MS - (Date.now() - LAUNCHED_AT)));
    return () => clearTimeout(timer);
  }, []);

  const done = storeLoaded && minTimePassed;
  if (done) return null;
  return (
    <Animated.View exiting={FadeOut.duration(300)} style={styles.overlay}>
      <LaunchScreen />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  overlay: { ...StyleSheet.absoluteFill, zIndex: 1 },
});
