import { Image } from 'expo-image';
import { StyleSheet, View } from 'react-native';
import Animated, { FadeIn, ZoomIn } from 'react-native-reanimated';

import { AppText } from '@/components/ui/app-text';
import { Icon } from '@/components/ui/icon';
import { Pill } from '@/components/ui/pill';
import { Colors, Radius, Spacing } from '@/constants/theme';
import { useTranslation } from '@/hooks/use-translation';

import { DETECTORS } from '../detectors';
import { StepLayout } from './StepLayout';
import { Wordmark } from './Wordmark';

// The same for the ticks, the captions and the counter: all come in together
const DELAY_MS = 300;
const DURATION_MS = 500;

/** Step 4: detectors the rewritten text passes, all ticks come in at once. */
export function DetectorsStep({ onNext }: { onNext: () => void }) {
  const { t } = useTranslation();

  return (
    <StepLayout
      step={4}
      title={t('onboarding.detectors.title')}
      subtitle={t('onboarding.detectors.subtitle')}
      action={{ title: t('onboarding.continue'), onPress: onNext }}>
      <View style={styles.brand}>
        <AppText color={Colors.textSecondary} style={styles.meta}>
          {t('onboarding.detectors.by')}
        </AppText>
        <Wordmark />
      </View>
      <View style={styles.header}>
        <AppText color={Colors.textSecondary} style={styles.headerTitle}>
          {t('onboarding.detectors.list')}
        </AppText>
        <Animated.View entering={FadeIn.delay(DELAY_MS).duration(DURATION_MS)}>
          <Pill label={`${DETECTORS.length}/${DETECTORS.length}`} color={Colors.green} softColor={Colors.greenSoft} />
        </Animated.View>
      </View>
      <View style={styles.grid}>
        {DETECTORS.map(({ name, logo }) => (
          <View key={name} accessible style={styles.card}>
            <View style={styles.cardTop}>
              <View style={styles.logoTile}>
                <Image source={logo} contentFit="contain" style={styles.logo} />
              </View>
              <Animated.View entering={ZoomIn.delay(DELAY_MS).duration(DURATION_MS)} style={styles.tick}>
                <Icon name="check" size={12} color={Colors.accentText} />
              </Animated.View>
            </View>
            <AppText variant="headline" numberOfLines={1} style={styles.name}>
              {name}
            </AppText>
            <Animated.View entering={FadeIn.delay(DELAY_MS).duration(DURATION_MS)}>
              <AppText color={Colors.textSecondary} style={styles.meta}>
                {t('onboarding.detectors.passed')}
              </AppText>
            </Animated.View>
          </View>
        ))}
      </View>
    </StepLayout>
  );
}

const styles = StyleSheet.create({
  brand: {
    alignItems: 'center',
    marginTop: 18,
    paddingVertical: 14,
    borderRadius: Radius.xl,
    backgroundColor: Colors.surface,
  },
  meta: { fontSize: 13, lineHeight: 18 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: Spacing.lg,
    marginBottom: Spacing.sm,
    marginLeft: Spacing.lg,
  },
  // As in SectionHeader, which has no place for the pill
  headerTitle: { flex: 1, fontSize: 13, lineHeight: 18, fontWeight: '600', letterSpacing: 0.4, textTransform: 'uppercase' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  card: {
    flexGrow: 1,
    flexBasis: '45%',
    paddingVertical: Spacing.md,
    paddingHorizontal: 14,
    borderRadius: Radius.xl,
    backgroundColor: Colors.surface,
  },
  cardTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  logoTile: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 10,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: Colors.separator,
    // White in the dark theme too: the logos are drawn for a white background
    backgroundColor: '#FFFFFF',
  },
  logo: { width: 28, height: 28 },
  tick: {
    width: 22,
    height: 22,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: Radius.pill,
    backgroundColor: Colors.green,
  },
  name: { marginTop: Spacing.sm },
});
