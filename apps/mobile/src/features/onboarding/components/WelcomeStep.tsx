import { StyleSheet, View, type ColorValue } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import type { IconName } from '@/components/ui/icon';
import { IconTile } from '@/components/ui/icon-tile';
import { ScoreRing } from '@/components/ui/score-ring';
import { Colors, Radius, Spacing } from '@/constants/theme';
import { useTranslation } from '@/hooks/use-translation';
import type { TranslationKey } from '@/lib/i18n';

import { StepLayout } from './StepLayout';
import { Wordmark } from './Wordmark';

type Tool = { title: TranslationKey; icon: IconName; color: ColorValue; background: ColorValue };

const TOOLS: Tool[] = [
  { title: 'onboarding.welcome.text', icon: 'text', color: Colors.accent, background: Colors.accentSoft },
  { title: 'onboarding.welcome.humanize', icon: 'sparkles', color: Colors.purple, background: Colors.purpleSoft },
  { title: 'onboarding.welcome.images', icon: 'visual', color: Colors.orange, background: Colors.orangeSoft },
  { title: 'onboarding.welcome.plagiarism', icon: 'plagiarism', color: Colors.green, background: Colors.greenSoft },
];

/** Step 1: the wordmark in a full ring and the four tools. */
export function WelcomeStep({ onNext }: { onNext: () => void }) {
  const { t } = useTranslation();

  return (
    <StepLayout
      step={1}
      title={t('onboarding.welcome.title')}
      subtitle={t('onboarding.welcome.subtitle')}
      action={{ title: t('onboarding.continue'), onPress: onNext }}
      hero={
        <View style={styles.ring}>
          <ScoreRing value={100} size={240} strokeWidth={12} color={Colors.accent}>
            <Wordmark />
          </ScoreRing>
        </View>
      }>
      <View style={styles.tools}>
        {TOOLS.map((tool) => (
          <View key={tool.title} style={styles.tool}>
            <IconTile icon={tool.icon} color={tool.color} background={tool.background} />
            <AppText style={styles.toolTitle}>{t(tool.title)}</AppText>
          </View>
        ))}
      </View>
    </StepLayout>
  );
}

const styles = StyleSheet.create({
  ring: { alignItems: 'center', marginBottom: Spacing.xxl },
  tools: {
    flexDirection: 'row',
    marginTop: Spacing.xxl,
    paddingVertical: Spacing.lg,
    paddingHorizontal: Spacing.sm,
    borderRadius: Radius.xl,
    backgroundColor: Colors.surface,
  },
  tool: { flex: 1, alignItems: 'center', gap: Spacing.sm },
  toolTitle: { fontSize: 13, lineHeight: 18, fontWeight: '600' },
});
