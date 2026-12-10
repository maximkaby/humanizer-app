import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { Icon } from '@/components/ui/icon';
import { Colors, Spacing } from '@/constants/theme';
import { useTranslation } from '@/hooks/use-translation';

// Заглушка: камера с выбором предмета — этап 4.
export default function SolveScreen() {
  const { t } = useTranslation();
  return (
    <View style={styles.screen}>
      <Icon name="scan" size={48} color={Colors.green} />
      <AppText variant="title">{t('tools.solver.title')}</AppText>
      <AppText color={Colors.textSecondary} style={styles.text}>
        {t('solve.placeholder')}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.md,
    padding: Spacing.xl,
  },
  text: { textAlign: 'center' },
});
