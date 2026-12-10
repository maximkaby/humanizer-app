import * as Clipboard from 'expo-clipboard';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Colors, Radius, Spacing } from '@/constants/theme';
import { useTranslation } from '@/hooks/use-translation';

import { AppText } from './app-text';
import { Icon } from './icon';

/** Карточка с результатом и кнопкой «Копировать». */
export function ResultCard({ text }: { text: string }) {
  const { t } = useTranslation();
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    await Clipboard.setStringAsync(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <AppText variant="overline" color={Colors.textSecondary}>
          {t('common.result')}
        </AppText>
        <Pressable accessibilityRole="button" onPress={copy} hitSlop={8} style={styles.copy}>
          <Icon name={copied ? 'check' : 'copy'} size={14} color={Colors.accent} />
          <AppText variant="caption" color={Colors.accent}>
            {copied ? t('common.copied') : t('common.copy')}
          </AppText>
        </Pressable>
      </View>
      <AppText selectable>{text}</AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: Colors.accent,
    padding: Spacing.lg,
    gap: Spacing.md,
  },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  copy: { flexDirection: 'row', alignItems: 'center', gap: Spacing.xs },
});
