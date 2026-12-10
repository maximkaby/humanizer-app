import { ScrollView, StyleSheet, View } from 'react-native';

import { TabScreen } from '@/components/app-header';
import { AppText } from '@/components/ui/app-text';
import { Icon, type IconName } from '@/components/ui/icon';
import { Colors, Radius, Spacing } from '@/constants/theme';
import { useTranslation } from '@/hooks/use-translation';

type Props = { icon: IconName; title: string; description: string };

/** Временная вкладка: показывает, что будет здесь, пока экран не готов. */
export function ComingSoonTab({ icon, title, description }: Props) {
  const { t } = useTranslation();

  return (
    <TabScreen>
      <ScrollView
        style={styles.screen}
        contentContainerStyle={styles.content}
        contentInsetAdjustmentBehavior="automatic">
        <View style={styles.card}>
          <AppText variant="headline">{title}</AppText>
          <View style={styles.dropzone}>
            <Icon name={icon} size={40} color={Colors.textMuted} />
            <View style={styles.badge}>
              <AppText variant="caption" color={Colors.accent} style={styles.badgeText}>
                {t('common.soon')}
              </AppText>
            </View>
          </View>
        </View>
        <AppText variant="caption" color={Colors.textMuted} style={styles.description}>
          {description}
        </AppText>
      </ScrollView>
    </TabScreen>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Colors.background },
  content: { padding: Spacing.lg, gap: Spacing.md },
  card: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    gap: Spacing.md,
  },
  dropzone: {
    height: 180,
    borderRadius: Radius.md,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.md,
  },
  badge: {
    backgroundColor: Colors.accentSoft,
    borderRadius: Radius.pill,
    paddingHorizontal: Spacing.md,
    paddingVertical: 4,
  },
  badgeText: { fontWeight: '700' },
  description: { paddingHorizontal: Spacing.xs },
});
