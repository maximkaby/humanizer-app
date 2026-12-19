import { ScrollView, StyleSheet } from 'react-native';

import { Colors, Spacing } from '@/constants/theme';

// Theme and language follow the iPhone; other settings will come here
export default function SettingsScreen() {
  return <ScrollView style={styles.screen} contentContainerStyle={styles.content} />;
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Colors.background },
  content: { padding: Spacing.lg, gap: Spacing.xl },
});
