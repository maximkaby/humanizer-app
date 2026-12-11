import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { Icon } from '@/components/ui/icon';
import { Colors, Spacing } from '@/constants/theme';
import { useTranslation } from '@/hooks/use-translation';

/** Empty state of the sources section: nothing was found elsewhere. */
export function NoSources() {
  const { t } = useTranslation();

  return (
    <View style={styles.block}>
      <View style={styles.badge}>
        <Icon name="seal" size={26} color={Colors.green} />
      </View>
      <AppText variant="headline" style={styles.center}>
        {t('report.plagiarism.noSources')}
      </AppText>
      <AppText color={Colors.textSecondary} style={[styles.center, styles.note]}>
        {t('report.plagiarism.noSourcesNote')}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  block: {
    backgroundColor: Colors.surface,
    borderRadius: 20,
    marginHorizontal: Spacing.lg,
    paddingVertical: Spacing.xl,
    paddingHorizontal: Spacing.lg,
    alignItems: 'center',
    gap: Spacing.xs,
  },
  badge: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: Colors.greenSoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.sm,
  },
  center: { textAlign: 'center' },
  note: { fontSize: 14, lineHeight: 19 },
});
