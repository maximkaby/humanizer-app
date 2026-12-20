import { StyleSheet, Text, View, type ColorValue } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { AppText } from '@/components/ui/app-text';
import { GroupedList, ListRow, SectionHeader } from '@/components/ui/grouped-list';
import type { IconName } from '@/components/ui/icon';
import { IconTile } from '@/components/ui/icon-tile';
import { LoadingBar } from '@/components/ui/loading-bar';
import { Pill } from '@/components/ui/pill';
import { ScoreRing } from '@/components/ui/score-ring';
import { Colors, Spacing } from '@/constants/theme';
import { ZONE_COLORS, getScoreZone } from '@/features/detector/score';
import { useTranslation } from '@/hooks/use-translation';
import type { TranslationKey } from '@/lib/i18n';

type Tool = {
  title: TranslationKey;
  hint: TranslationKey;
  icon: IconName;
  color: ColorValue;
  background: ColorValue;
  /** Sample score for the mini ring; without it the row shows the "Original" pill */
  sampleScore?: number;
};

// The scores only illustrate each zone, they are not real checks
const TOOLS: Tool[] = [
  { title: 'launch.detect', hint: 'launch.detectHint', icon: 'text', color: Colors.accent, background: Colors.accentSoft, sampleScore: 92 },
  { title: 'launch.image', hint: 'launch.imageHint', icon: 'visual', color: Colors.orange, background: Colors.orangeSoft, sampleScore: 64 },
  { title: 'launch.humanize', hint: 'launch.humanizeHint', icon: 'sparkles', color: Colors.purple, background: Colors.purpleSoft, sampleScore: 8 },
  { title: 'launch.plagiarism', hint: 'launch.plagiarismHint', icon: 'plagiarism', color: Colors.green, background: Colors.greenSoft },
];

/** Shown over the app while it starts: wordmark, tagline, loading bar and the list of tools. */
export function LaunchScreen() {
  const { t } = useTranslation();
  const name = t('app.name');

  return (
    <View style={styles.screen}>
      <View style={styles.brand}>
        <View style={styles.titleBlock}>
          {/* Wordmark: "Human" + "izer" in the accent color */}
          <AppText style={styles.wordmark}>
            {name.slice(0, -4)}
            <Text style={styles.wordmarkAccent}>{name.slice(-4)}</Text>
          </AppText>
          <AppText color={Colors.textSecondary}>{t('launch.tagline')}</AppText>
        </View>
        <LoadingBar label={t('launch.loading')} />
      </View>
      <SectionHeader title={t('launch.tools')} />
      <GroupedList>
        {TOOLS.map((tool, index) => (
          // Rows come in one by one; Reanimated skips this under Reduce Motion
          <Animated.View key={tool.title} entering={FadeInDown.delay(150 + index * 150).duration(500)}>
            <ListRow
              last={index === TOOLS.length - 1}
              leading={<IconTile icon={tool.icon} color={tool.color} background={tool.background} />}
              trailing={
                tool.sampleScore != null ? (
                  <ScoreRing value={tool.sampleScore} size={40} strokeWidth={4} color={ZONE_COLORS[getScoreZone(tool.sampleScore)]}>
                    <AppText style={styles.score}>{tool.sampleScore}</AppText>
                  </ScoreRing>
                ) : (
                  <Pill label={t('launch.original')} color={Colors.green} softColor={Colors.greenSoft} />
                )
              }>
              <AppText variant="headline">{t(tool.title)}</AppText>
              <AppText color={Colors.textSecondary} style={styles.hint}>
                {t(tool.hint)}
              </AppText>
            </ListRow>
          </Animated.View>
        ))}
      </GroupedList>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, justifyContent: 'center', paddingBottom: 56, backgroundColor: Colors.background },
  brand: { alignItems: 'center', gap: 20, marginBottom: 30, paddingHorizontal: Spacing.lg },
  titleBlock: { alignItems: 'center', gap: 6 },
  wordmark: { fontSize: 44, lineHeight: 50, fontWeight: '800', letterSpacing: -1.2 },
  wordmarkAccent: { color: Colors.accent },
  score: { fontSize: 11, fontWeight: '800', fontVariant: ['tabular-nums'] },
  hint: { fontSize: 13, lineHeight: 18 },
});
