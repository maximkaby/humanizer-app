import { Pressable, StyleSheet } from 'react-native';

import { Colors, Radius, Spacing } from '@/constants/theme';
import { useTranslation } from '@/hooks/use-translation';

import { AppText } from './app-text';
import { Icon } from './icon';

/** Фиолетовая кнопка «Получить PRO» — откроет пейволл (этап 3). */
export function ProButton({ onPress }: { onPress: () => void }) {
  const { t } = useTranslation();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.button, pressed && { opacity: 0.8 }]}>
      <Icon name="gift" size={13} color={Colors.pro} />
      <AppText variant="caption" color={Colors.pro} style={styles.label}>
        {t('common.getPro')}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: Spacing.md,
    paddingVertical: 7,
    borderRadius: Radius.pill,
    backgroundColor: Colors.proSoft,
    borderWidth: 1,
    borderColor: 'rgba(179, 157, 255, 0.35)',
  },
  label: { fontWeight: '800', textTransform: 'uppercase', letterSpacing: 0.5 },
});
