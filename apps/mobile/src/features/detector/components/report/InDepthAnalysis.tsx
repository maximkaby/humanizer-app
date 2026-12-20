import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { Colors, Spacing } from '@/constants/theme';

/** "In-Depth Analysis" paragraph in a grouped block. */
export function InDepthAnalysis({ analysis }: { analysis: string }) {
  return (
    <View style={styles.card}>
      <AppText style={styles.text}>{analysis}</AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: Colors.surface, borderRadius: 20, marginHorizontal: Spacing.lg, padding: Spacing.lg },
  text: { fontSize: 16, lineHeight: 23, fontWeight: '400' },
});
