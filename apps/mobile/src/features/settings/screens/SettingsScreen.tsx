import { ScrollView, StyleSheet } from 'react-native';

import { Colors } from '@/constants/theme';

// Theme and language follow the iPhone; other settings will come here
export default function SettingsScreen() {
  return <ScrollView style={styles.screen} />;
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Colors.background },
});
