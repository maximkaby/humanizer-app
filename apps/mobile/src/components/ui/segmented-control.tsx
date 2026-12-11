import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View, type LayoutChangeEvent, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { Colors } from '@/constants/theme';

import { AppText } from './app-text';

type Option<T extends string> = { value: T; label: string };

type Props<T extends string> = {
  options: Option<T>[];
  value: T;
  onChange: (value: T) => void;
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
};

const HEIGHT = 36;
const INSET = 2;

/** Capsule switch: grey track, the selected option is a white capsule that moves between options. */
export function SegmentedControl<T extends string>({ options, value, onChange, accessibilityLabel, style }: Props<T>) {
  const [width, setWidth] = useState(0);
  const index = Math.max(0, options.findIndex((o) => o.value === value));
  const segment = width > 0 ? (width - INSET * 2) / options.length : 0;
  const x = useSharedValue(0);

  useEffect(() => {
    x.set(withTiming(index * segment, { duration: 180, easing: Easing.out(Easing.quad) }));
  }, [index, segment, x]);

  const thumbStyle = useAnimatedStyle(() => ({ transform: [{ translateX: x.get() }] }));

  const onLayout = (e: LayoutChangeEvent) => {
    const next = e.nativeEvent.layout.width;
    // Jump without animation on the first layout
    if (width === 0) x.set(index * ((next - INSET * 2) / options.length));
    setWidth(next);
  };

  return (
    <View accessibilityRole="tablist" accessibilityLabel={accessibilityLabel} onLayout={onLayout} style={[styles.track, style]}>
      {segment > 0 && <Animated.View style={[styles.thumb, { width: segment }, thumbStyle]} />}
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <Pressable
            key={option.value}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
            onPress={() => onChange(option.value)}
            hitSlop={{ top: 4, bottom: 4 }}
            style={styles.segment}>
            <AppText color={selected ? Colors.text : Colors.textSecondary} style={styles.label}>
              {option.label}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    height: HEIGHT,
    borderRadius: HEIGHT / 2,
    backgroundColor: Colors.track,
    padding: INSET,
    flexDirection: 'row',
  },
  thumb: {
    position: 'absolute',
    top: INSET,
    left: INSET,
    bottom: INSET,
    borderRadius: (HEIGHT - INSET * 2) / 2,
    backgroundColor: Colors.thumb,
    boxShadow: '0 1px 3px rgba(15, 27, 45, 0.14)',
  },
  segment: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  label: { fontSize: 15, fontWeight: '600' },
});
