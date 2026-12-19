import { StyleSheet, type ColorValue } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';

import { GroupedList } from '@/components/ui/grouped-list';
import { MeterRow } from '@/components/ui/meter-row';
import { Spacing } from '@/constants/theme';
import { useTranslation } from '@/hooks/use-translation';

export type Meters = { writingStyle: number; vocabulary: number; sentenceStructure: number };

/** Three sample meters under the text of the detector and humanizer steps. */
export function StepMeters({ values, color }: { values: Meters; color: ColorValue }) {
  const { t } = useTranslation();

  return (
    <Animated.View entering={FadeIn.duration(300)} style={styles.meters}>
      <GroupedList>
        <MeterRow label={t('onboarding.meters.writingStyle')} value={values.writingStyle} color={color} />
        <MeterRow label={t('onboarding.meters.vocabulary')} value={values.vocabulary} color={color} />
        <MeterRow label={t('onboarding.meters.sentenceStructure')} value={values.sentenceStructure} color={color} last />
      </GroupedList>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  // GroupedList has its own side margins, the step has them too
  meters: { marginTop: 10, marginHorizontal: -Spacing.lg },
});
