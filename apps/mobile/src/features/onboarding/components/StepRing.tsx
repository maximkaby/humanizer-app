import { useEffect } from 'react';
import { StyleSheet, View, type ColorValue } from 'react-native';
import Animated, { useAnimatedProps, useSharedValue, withTiming } from 'react-native-reanimated';
import Svg, { Circle } from 'react-native-svg';

import { AppText } from '@/components/ui/app-text';
import { Colors, Spacing } from '@/constants/theme';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

const SIZE = 120;
const STROKE = 12;
const CENTER = SIZE / 2;
const RADIUS = (SIZE - STROKE) / 2;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

type Props = {
  /** 0–100; null: no result yet, the ring is empty */
  score: number | null;
  color: ColorValue;
  caption: string;
};

/** Score ring of the sample checks: empty until there is a score, then fills up to it. */
export function StepRing({ score, color, caption }: Props) {
  const fill = useSharedValue(0);

  useEffect(() => {
    fill.value = score == null ? 0 : withTiming(score / 100, { duration: 700 });
  }, [fill, score]);

  const arcProps = useAnimatedProps(() => ({ strokeDashoffset: CIRCUMFERENCE * (1 - fill.value) }));

  return (
    <View
      accessible
      accessibilityLabel={score != null ? `${caption}: ${score}%` : caption}
      style={styles.ring}>
      <Svg width={SIZE} height={SIZE}>
        <Circle cx={CENTER} cy={CENTER} r={RADIUS} stroke={Colors.track} strokeWidth={STROKE} fill="none" />
        {/* Not drawn while empty: the round cap would leave a dot */}
        {score != null && (
          <AnimatedCircle
            cx={CENTER}
            cy={CENTER}
            r={RADIUS}
            stroke={color}
            strokeWidth={STROKE}
            fill="none"
            strokeLinecap="round"
            strokeDasharray={CIRCUMFERENCE}
            rotation={-90}
            origin={`${CENTER}, ${CENTER}`}
            animatedProps={arcProps}
          />
        )}
      </Svg>
      <View style={styles.center}>
        <AppText allowFontScaling={false} style={styles.score}>
          {score != null ? `${score}%` : '–'}
        </AppText>
        <AppText allowFontScaling={false} variant="caption" color={Colors.textSecondary}>
          {caption}
        </AppText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  ring: { width: SIZE, height: SIZE, marginTop: Spacing.md, marginBottom: Spacing.md, alignSelf: 'center' },
  center: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center' },
  score: { fontSize: 34, lineHeight: 38, fontWeight: '800', letterSpacing: -1.2, fontVariant: ['tabular-nums'] },
});
