import { StyleSheet, Text } from 'react-native';

import { Pill } from '@/components/ui/pill';
import { Colors } from '@/constants/theme';
import { useTranslation } from '@/hooks/use-translation';

import { useStepPhase } from '../hooks/useStepPhase';
import { ScanText } from './ScanText';
import { StepLayout } from './StepLayout';
import { StepMeters, type Meters } from './StepMeters';
import { StepRing } from './StepRing';

// Fixed sample, not a real check
const HUMAN_SCORE = 6;
const HUMAN_METERS: Meters = { writingStyle: 12, vocabulary: 8, sentenceStructure: 10 };

/** Step 3: opened by "Humanize" on step 2, so it starts rewriting the same paragraph at once. */
export function HumanizeStep({ onNext }: { onNext: () => void }) {
  const { t } = useTranslation();
  const { phase } = useStepPhase('working');
  const done = phase === 'after';

  return (
    <StepLayout
      step={3}
      title={t('onboarding.humanize.title')}
      subtitle={t(done ? 'onboarding.humanize.after' : 'onboarding.humanize.working')}
      action={{ title: t('onboarding.continue'), disabled: !done, onPress: onNext }}>
      <StepRing score={done ? HUMAN_SCORE : null} color={Colors.green} caption={t('onboarding.aiProbability')} />
      <Pill
        label={t(done ? 'onboarding.humanize.verdict' : 'onboarding.humanize.rewriting')}
        color={Colors.green}
        softColor={Colors.greenSoft}
      />
      <ScanText
        phase={phase}
        lineColor={Colors.green}
        before={<Text style={styles.ai}>{t('onboarding.sample.ai')}</Text>}
        after={<Text style={styles.rewritten}>{t('onboarding.sample.rewritten')}</Text>}
      />
      {done && <StepMeters values={HUMAN_METERS} color={Colors.green} />}
    </StepLayout>
  );
}

const styles = StyleSheet.create({
  ai: { backgroundColor: Colors.redSoft },
  rewritten: { backgroundColor: Colors.greenSoft },
});
