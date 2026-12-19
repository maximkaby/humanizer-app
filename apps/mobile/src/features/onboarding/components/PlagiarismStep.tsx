import { StyleSheet, Text, View } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { GroupedList, ListRow, SectionHeader } from '@/components/ui/grouped-list';
import { Pill } from '@/components/ui/pill';
import { Colors, Radius, Spacing } from '@/constants/theme';
import { useTranslation } from '@/hooks/use-translation';
import type { TranslationKey } from '@/lib/i18n';

import { StepLayout } from './StepLayout';
import { StepRing } from './StepRing';

type Source = { title: TranslationKey; site: TranslationKey; percent: number };

// Fixed sample, not a real check; the order gives the numbers in the text
const SOURCES: Source[] = [
  { title: 'onboarding.plagiarism.source1', site: 'onboarding.plagiarism.source1Site', percent: 55 },
  { title: 'onboarding.plagiarism.source2', site: 'onboarding.plagiarism.source2Site', percent: 30 },
];
const SCORE = SOURCES.reduce((total, source) => total + source.percent, 0);

/** Step 5: a checked text with numbered copied phrases and their sources under the same numbers. */
export function PlagiarismStep({ onNext }: { onNext: () => void }) {
  const { t } = useTranslation();

  return (
    <StepLayout
      step={5}
      title={t('onboarding.plagiarism.title')}
      subtitle={t('onboarding.plagiarism.subtitle')}
      action={{ title: t('onboarding.start'), onPress: onNext }}>
      <StepRing score={SCORE} color={Colors.red} caption={t('onboarding.plagiarism.score')} />
      <Pill label={t('onboarding.plagiarism.verdict')} color={Colors.red} softColor={Colors.redSoft} />
      <View style={styles.card}>
        <AppText color={Colors.textSecondary} style={styles.cardTitle}>
          {t('onboarding.plagiarism.yourText')}
        </AppText>
        <AppText style={styles.text}>
          <Text style={styles.copied}>{t('onboarding.plagiarism.copied1')}</Text>
          <Marker number={1} />
          {` ${t('onboarding.plagiarism.own')} `}
          <Text style={styles.copied}>{t('onboarding.plagiarism.copied2')}</Text>
          <Marker number={2} />
        </AppText>
      </View>
      <View style={styles.sources}>
        <SectionHeader title={t('onboarding.plagiarism.copiedFrom')} />
        <GroupedList>
          {SOURCES.map(({ title, site, percent }, index) => (
            <ListRow
              key={title}
              last={index === SOURCES.length - 1}
              leading={
                <View style={styles.tile}>
                  <AppText color={Colors.red} style={styles.tileNumber}>
                    {index + 1}
                  </AppText>
                </View>
              }
              trailing={<AppText style={styles.percent}>{percent}%</AppText>}>
              <AppText style={styles.sourceTitle}>{t(title)}</AppText>
              <AppText color={Colors.textSecondary} style={styles.site}>
                {t(site)}
              </AppText>
            </ListRow>
          ))}
        </GroupedList>
      </View>
    </StepLayout>
  );
}

/** Number of the source, inline after a copied phrase. */
function Marker({ number }: { number: number }) {
  return (
    <View style={styles.marker}>
      <AppText allowFontScaling={false} color={Colors.surface} style={styles.markerNumber}>
        {number}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    marginTop: Spacing.lg,
    paddingVertical: 14,
    paddingHorizontal: Spacing.lg,
    gap: 6,
    borderRadius: Radius.xl,
    backgroundColor: Colors.surface,
  },
  cardTitle: { fontSize: 13, lineHeight: 18, fontWeight: '600' },
  text: { lineHeight: 23 },
  copied: { backgroundColor: Colors.redSoft },
  marker: {
    width: 17,
    height: 17,
    marginLeft: Spacing.xs,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: Radius.pill,
    backgroundColor: Colors.red,
    // An inline view stands on the baseline; this centers it on the letters
    transform: [{ translateY: 3 }],
  },
  markerNumber: { fontSize: 11, lineHeight: 14, fontWeight: '700' },
  // SectionHeader and GroupedList have their own side margins, the step has them too
  sources: { marginHorizontal: -Spacing.lg },
  tile: {
    width: 30,
    height: 30,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: Radius.sm,
    backgroundColor: Colors.redSoft,
  },
  tileNumber: { fontSize: 16, fontWeight: '800' },
  percent: { fontSize: 16, fontWeight: '700', fontVariant: ['tabular-nums'] },
  sourceTitle: { lineHeight: 19, fontWeight: '600' },
  site: { fontSize: 13, lineHeight: 17 },
});
