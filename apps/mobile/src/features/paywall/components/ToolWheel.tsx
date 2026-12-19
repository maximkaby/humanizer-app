import { useEffect } from 'react';
import { StyleSheet, View, type ColorValue } from 'react-native';
import Animated, {
  Easing,
  interpolate,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';

import { AppText } from '@/components/ui/app-text';
import { Icon, type IconName } from '@/components/ui/icon';
import { Colors, Radius, Spacing } from '@/constants/theme';
import { useTranslation } from '@/hooks/use-translation';
import type { TranslationKey } from '@/lib/i18n';

type Tool = { title: TranslationKey; result: TranslationKey; icon: IconName; color: ColorValue; softColor: ColorValue };

// The results only illustrate each tool, they are not real checks
const TOOLS: Tool[] = [
  { title: 'paywall.wheel.detection', result: 'paywall.wheel.detectionResult', icon: 'scan', color: Colors.red, softColor: Colors.redSoft },
  { title: 'paywall.wheel.humanizer', result: 'paywall.wheel.humanizerResult', icon: 'sparkles', color: Colors.green, softColor: Colors.greenSoft },
  { title: 'paywall.wheel.paraphrase', result: 'paywall.wheel.paraphraseResult', icon: 'paraphrase', color: Colors.blue, softColor: Colors.blueSoft },
  { title: 'paywall.wheel.plagiarism', result: 'paywall.wheel.plagiarismResult', icon: 'search', color: Colors.green, softColor: Colors.greenSoft },
  { title: 'paywall.wheel.images', result: 'paywall.wheel.imagesResult', icon: 'visual', color: Colors.red, softColor: Colors.redSoft },
];

const ROW_HEIGHT = 32;
const HIGHLIGHT_HEIGHT = 40;
const HALF = TOOLS.length / 2;
const TURN_EVERY_MILLISECONDS = 1500;

/** Endless list of the tools: turns by one row every 1.5 s, the middle row is highlighted. Still under Reduce Motion. */
export function ToolWheel() {
  const reduceMotion = useReducedMotion();
  const position = useSharedValue(0);

  useEffect(() => {
    if (reduceMotion) return;
    const timer = setInterval(() => {
      const next = Math.round(position.value) + 1;
      position.value = withTiming(next, { duration: 450, easing: Easing.out(Easing.cubic) });
    }, TURN_EVERY_MILLISECONDS);
    return () => clearInterval(timer);
  }, [position, reduceMotion]);

  return (
    <View accessibilityElementsHidden style={styles.wheel}>
      <View style={styles.highlight} />
      {TOOLS.map((tool, index) => (
        <WheelRow key={tool.title} tool={tool} index={index} position={position} />
      ))}
    </View>
  );
}

type WheelRowProps = { tool: Tool; index: number; position: SharedValue<number> };

function WheelRow({ tool, index, position }: WheelRowProps) {
  const { t } = useTranslation();

  // Rows from the middle one, from -2.5 to 2.5: a row jumps to the other end while it is invisible
  const rowStyle = useAnimatedStyle(() => {
    const shifted = (index - position.value + HALF) % TOOLS.length;
    const distance = (shifted < 0 ? shifted + TOOLS.length : shifted) - HALF;
    return {
      opacity: interpolate(Math.abs(distance), [0, 1, 2, 2.5], [1, 0.7, 0.25, 0]),
      transform: [{ translateY: distance * ROW_HEIGHT }],
    };
  });

  return (
    <Animated.View style={[styles.row, rowStyle]}>
      <Icon name={tool.icon} size={19} color={Colors.accent} />
      <AppText allowFontScaling={false} variant="headline" numberOfLines={1} style={styles.title}>
        {t(tool.title)}
      </AppText>
      <View style={[styles.result, { backgroundColor: tool.softColor }]}>
        <View style={[styles.dot, { backgroundColor: tool.color }]} />
        <AppText allowFontScaling={false} style={styles.resultLabel}>
          {t(tool.result)}
        </AppText>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wheel: { height: ROW_HEIGHT * TOOLS.length, overflow: 'hidden' },
  highlight: {
    position: 'absolute',
    top: ROW_HEIGHT * HALF - HIGHLIGHT_HEIGHT / 2,
    left: 0,
    right: 0,
    height: HIGHLIGHT_HEIGHT,
    borderRadius: Radius.pill,
    backgroundColor: Colors.surface,
  },
  row: {
    position: 'absolute',
    top: ROW_HEIGHT * (HALF - 0.5),
    left: 0,
    right: 0,
    height: ROW_HEIGHT,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    paddingLeft: Spacing.lg,
    paddingRight: Spacing.sm,
  },
  title: { flex: 1 },
  result: {
    height: 24,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    borderRadius: Radius.pill,
  },
  dot: { width: 6, height: 6, borderRadius: Radius.pill },
  resultLabel: { fontSize: 13, lineHeight: 18, fontWeight: '700' },
});
