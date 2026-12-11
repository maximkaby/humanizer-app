import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Colors, Spacing } from '@/constants/theme';

import { AppText } from './app-text';

type SectionHeaderProps = {
  title: string;
  action?: { label: string; onPress: () => void };
};

/** iOS-style section title above a grouped list, with an optional link on the right. */
export function SectionHeader({ title, action }: SectionHeaderProps) {
  return (
    <View style={styles.header}>
      <AppText color={Colors.textSecondary} style={styles.headerTitle}>
        {title}
      </AppText>
      {action && (
        <Pressable accessibilityRole="button" onPress={action.onPress} hitSlop={8}>
          <AppText color={Colors.accent} style={styles.headerAction}>
            {action.label}
          </AppText>
        </Pressable>
      )}
    </View>
  );
}

/** White rounded block that holds ListRows. */
export function GroupedList({ children }: { children: ReactNode }) {
  return <View style={styles.list}>{children}</View>;
}

type ListRowProps = {
  leading?: ReactNode;
  children: ReactNode;
  trailing?: ReactNode;
  onPress?: () => void;
  /** The last row has no separator */
  last?: boolean;
};

export function ListRow({ leading, children, trailing, onPress, last }: ListRowProps) {
  const content = (
    <>
      {leading}
      <View style={styles.body}>{children}</View>
      {trailing}
    </>
  );
  const style = [styles.row, !last && styles.separator];
  return onPress ? (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [style, pressed && { backgroundColor: Colors.surfaceRaised }]}>
      {content}
    </Pressable>
  ) : (
    <View style={style}>{content}</View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    marginTop: 26,
    marginBottom: Spacing.sm,
    marginHorizontal: 20,
  },
  headerTitle: { fontSize: 13, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.4 },
  headerAction: { fontSize: 15, fontWeight: '500' },
  list: {
    backgroundColor: Colors.surface,
    borderRadius: 20,
    overflow: 'hidden',
    marginHorizontal: Spacing.lg,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
  },
  separator: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: Colors.separator },
  body: { flex: 1, minWidth: 0 },
});
