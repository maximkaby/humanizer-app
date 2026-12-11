import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { Icon } from '@/components/ui/icon';
import { Colors, Spacing } from '@/constants/theme';

type Props = { title: string; note: string };

/** Empty history, or nothing for the chosen filter: a white block with an icon. */
export function HistoryEmpty({ title, note }: Props) {
  return (
    <View style={styles.block}>
      <View style={styles.badge}>
        <Icon name="history" size={24} color={Colors.accent} />
      </View>
      <AppText variant="headline" style={styles.center}>
        {title}
      </AppText>
      <AppText color={Colors.textSecondary} style={[styles.center, styles.note]}>
        {note}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  block: {
    backgroundColor: Colors.surface,
    borderRadius: 20,
    marginHorizontal: Spacing.lg,
    marginTop: 28,
    paddingVertical: 28,
    paddingHorizontal: Spacing.lg,
    alignItems: 'center',
    gap: Spacing.xs,
  },
  badge: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: Colors.accentSoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.sm,
  },
  center: { textAlign: 'center' },
  note: { fontSize: 14, lineHeight: 19 },
});
