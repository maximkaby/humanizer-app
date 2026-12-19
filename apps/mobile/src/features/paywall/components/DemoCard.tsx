import { useEffect, useState } from 'react';
import { StyleSheet, View, type ColorValue } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';

import { AppText } from '@/components/ui/app-text';
import { Colors, Radius, Spacing } from '@/constants/theme';
import { useTranslation } from '@/hooks/use-translation';
import type { TranslationKey } from '@/lib/i18n';

type PhaseName = 'analyzing' | 'detected' | 'humanizing' | 'done';

type Phase = {
  next: PhaseName;
  duration: number;
  /** Where the line goes: 0 → 1 marks the text as AI, 1 → 2 rewrites it */
  stage: number;
  caption: TranslationKey;
  status: TranslationKey;
  color: ColorValue;
};

const PHASES: Record<PhaseName, Phase> = {
  analyzing: { next: 'detected', duration: 2500, stage: 1, caption: 'paywall.demo.analyzing', status: 'paywall.demo.checking', color: Colors.accent },
  detected: { next: 'humanizing', duration: 1500, stage: 1, caption: 'paywall.demo.done', status: 'paywall.demo.detected', color: Colors.red },
  humanizing: { next: 'done', duration: 2500, stage: 2, caption: 'paywall.demo.humanizing', status: 'paywall.demo.rewriting', color: Colors.green },
  done: { next: 'analyzing', duration: 3500, stage: 2, caption: 'paywall.demo.done', status: 'paywall.demo.human', color: Colors.green },
};

const LINE_HEIGHT = 26;
const TEXT_LINES = 4;
const TEXT_HEIGHT = LINE_HEIGHT * TEXT_LINES;

/** Decorative loop of fixed height: a line marks the text as AI, then rewrites it. Reduce Motion: only the result. */
export function DemoCard() {
  const { t } = useTranslation();
  const reduceMotion = useReducedMotion();
  const [phaseName, setPhaseName] = useState<PhaseName>(reduceMotion ? 'done' : 'analyzing');
  const stage = useSharedValue(reduceMotion ? 2 : 0);
  // The line and the bar: back to 0 while they are hidden, so they never appear at the end of their way
  const progress = useSharedValue(0);
  const phase = PHASES[phaseName];
  const working = phaseName === 'analyzing' || phaseName === 'humanizing';

  useEffect(() => {
    if (reduceMotion) return;
    const { next, duration, stage: target } = PHASES[phaseName];
    stage.value = withTiming(target, { duration, easing: Easing.linear });
    progress.value = working ? withTiming(1, { duration, easing: Easing.linear }) : 0;
    const timer = setTimeout(() => {
      if (next === 'analyzing') stage.value = 0;
      setPhaseName(next);
    }, duration);
    return () => clearTimeout(timer);
  }, [phaseName, progress, reduceMotion, stage, working]);

  const lineStyle = useAnimatedStyle(() => ({ transform: [{ translateY: progress.value * TEXT_HEIGHT }] }));
  const barStyle = useAnimatedStyle(() => ({ width: `${progress.value * 100}%` }));

  return (
    <View accessibilityElementsHidden style={styles.card}>
      <View style={styles.body}>
        <View style={styles.header}>
          <AppText allowFontScaling={false} color={Colors.textSecondary} style={styles.title}>
            {t('paywall.demo.title')}
          </AppText>
          <AppText allowFontScaling={false} color={Colors.textSecondary} style={styles.caption}>
            {t(phase.caption)}
          </AppText>
        </View>
        <View style={styles.text}>
          <TextLayer layer="plain" stage={stage} text={t('paywall.demo.before')} />
          <TextLayer layer="marked" stage={stage} text={t('paywall.demo.before')} highlight={Colors.redSoft} />
          <TextLayer layer="rewritten" stage={stage} text={t('paywall.demo.after')} highlight={Colors.greenSoft} />
          {working && <Animated.View style={[styles.line, { backgroundColor: phase.color }, lineStyle]} />}
        </View>
      </View>
      <View style={styles.footer}>
        <View style={styles.status}>
          <View style={[styles.dot, { backgroundColor: phase.color }]} />
          <AppText allowFontScaling={false} numberOfLines={1} style={styles.statusLabel}>
            {t(phase.status)}
          </AppText>
        </View>
        {working && (
          <View style={styles.track}>
            <Animated.View style={[styles.bar, { backgroundColor: phase.color }, barStyle]} />
          </View>
        )}
      </View>
    </View>
  );
}

type TextLayerProps = {
  layer: 'plain' | 'marked' | 'rewritten';
  stage: SharedValue<number>;
  text: string;
  highlight?: ColorValue;
};

/** One version of the text, cut to its part of the card: rewritten on top, marked in the middle, plain below the line. */
function TextLayer({ layer, stage, text, highlight }: TextLayerProps) {
  const windowStyle = useAnimatedStyle(() => {
    const marked = Math.min(stage.value, 1) * TEXT_HEIGHT;
    const rewritten = Math.max(stage.value - 1, 0) * TEXT_HEIGHT;
    if (layer === 'plain') return { top: marked, height: TEXT_HEIGHT - marked };
    if (layer === 'marked') return { top: rewritten, height: marked - rewritten };
    return { top: 0, height: rewritten };
  });
  // Keeps the text in place while its window moves
  const textStyle = useAnimatedStyle(() => {
    if (layer === 'plain') return { top: -Math.min(stage.value, 1) * TEXT_HEIGHT };
    if (layer === 'marked') return { top: -Math.max(stage.value - 1, 0) * TEXT_HEIGHT };
    return { top: 0 };
  });

  return (
    <Animated.View style={[styles.window, windowStyle]}>
      <Animated.View style={[styles.sample, textStyle]}>
        <AppText allowFontScaling={false} numberOfLines={TEXT_LINES} style={styles.sampleText}>
          <AppText allowFontScaling={false} style={[styles.sampleText, { backgroundColor: highlight }]}>
            {text}
          </AppText>
        </AppText>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: Radius.xl, backgroundColor: Colors.surface },
  body: { paddingTop: 14, paddingHorizontal: Spacing.lg, paddingBottom: Spacing.md },
  header: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: Spacing.sm },
  title: { fontSize: 13, lineHeight: 18, fontWeight: '600', letterSpacing: 0.4, textTransform: 'uppercase' },
  caption: { fontSize: 13, lineHeight: 18, fontWeight: '600' },
  text: { height: TEXT_HEIGHT },
  window: { position: 'absolute', left: 0, right: 0, overflow: 'hidden' },
  sample: { position: 'absolute', left: 0, right: 0, height: TEXT_HEIGHT },
  sampleText: { fontSize: 16, lineHeight: LINE_HEIGHT },
  line: { position: 'absolute', top: -1, left: -6, right: -6, height: 2, borderRadius: Radius.pill },
  footer: {
    height: 58,
    justifyContent: 'center',
    gap: Spacing.sm,
    paddingHorizontal: Spacing.lg,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: Colors.separator,
  },
  status: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  dot: { width: 8, height: 8, borderRadius: Radius.pill },
  statusLabel: { flex: 1, fontSize: 17, lineHeight: 22, fontWeight: '700' },
  track: { height: 4, borderRadius: Radius.pill, backgroundColor: Colors.track, overflow: 'hidden' },
  bar: { height: 4, borderRadius: Radius.pill },
});
