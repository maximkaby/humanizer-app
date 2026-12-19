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
const AI_SCORE = 85;
const AI_METERS: Meters = { writingStyle: 90, vocabulary: 86, sentenceStructure: 79 };

/** Step 2: the button checks a sample paragraph and marks the AI sentences, then leads to Humanize. */
export function DetectStep({ onNext }: { onNext: () => void }) {
  const { t } = useTranslation();
  const { phase, start } = useStepPhase();
  const done = phase === 'after';

  return (
    <StepLayout
      step={2}
      title={t('onboarding.detect.title')}
      subtitle={t(`onboarding.detect.${phase}`)}
      action={
        done
          ? { title: t('onboarding.humanize.action'), icon: 'sparkles', onPress: onNext }
          : { title: t('onboarding.detect.action'), icon: 'text', disabled: phase === 'working', onPress: start }
      }>
      <StepRing score={done ? AI_SCORE : null} color={Colors.red} caption={t('onboarding.aiProbability')} />
      {done ? (
        <Pill label={t('onboarding.detect.verdict')} color={Colors.red} softColor={Colors.redSoft} />
      ) : (
        <Pill
          label={t(phase === 'working' ? 'onboarding.detect.analyzing' : 'onboarding.detect.sample')}
          color={Colors.accent}
          softColor={Colors.accentSoft}
        />
      )}
      <ScanText
        phase={phase}
        lineColor={Colors.accent}
        before={t('onboarding.sample.ai')}
        after={<Text style={styles.marked}>{t('onboarding.sample.ai')}</Text>}
      />
      {done && <StepMeters values={AI_METERS} color={Colors.red} />}
    </StepLayout>
  );
}

const styles = StyleSheet.create({
  marked: { backgroundColor: Colors.redSoft },
});
