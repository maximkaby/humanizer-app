import { StyleSheet, Text } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { Colors } from '@/constants/theme';
import { useTranslation } from '@/hooks/use-translation';

/** Same wordmark as on the launch screen: "Human" + "izer" in the accent color. */
export function Wordmark() {
  const { t } = useTranslation();
  const name = t('app.name');

  return (
    <AppText style={styles.wordmark}>
      {name.slice(0, -4)}
      <Text style={styles.accent}>{name.slice(-4)}</Text>
    </AppText>
  );
}

const styles = StyleSheet.create({
  wordmark: { fontSize: 34, lineHeight: 40, fontWeight: '800', letterSpacing: -1 },
  accent: { color: Colors.accent },
});
