import * as Clipboard from 'expo-clipboard';
import { useEffect, useRef, useState } from 'react';
import { Share, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { CapsuleButton } from '@/components/ui/capsule-button';
import { SectionHeader } from '@/components/ui/grouped-list';
import { Colors, Spacing } from '@/constants/theme';
import { useTranslation } from '@/hooks/use-translation';

type Props = { title: string; text: string; canShare?: boolean };

/** Text in a white block, with Copy and (unless `canShare` is false) Share below. */
export function RewriteResult({ title, text, canShare = true }: Props) {
  const { t } = useTranslation();
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  const copy = async () => {
    await Clipboard.setStringAsync(text);
    setCopied(true);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(false), 1500);
  };

  const share = () => {
    Share.share({ message: text }).catch(() => {});
  };

  return (
    <>
      <SectionHeader title={title} />
      <View style={styles.block}>
        <AppText selectable style={styles.text}>
          {text}
        </AppText>
      </View>
      <View style={styles.actions}>
        <CapsuleButton
          variant="surface"
          icon={copied ? 'check' : 'copy'}
          title={copied ? t('common.copied') : t('common.copy')}
          onPress={copy}
          style={styles.action}
        />
        {canShare && (
          <CapsuleButton
            variant="surface"
            icon="upload"
            title={t('tools.humanizer.share')}
            onPress={share}
            style={styles.action}
          />
        )}
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  block: {
    backgroundColor: Colors.surface,
    borderRadius: 20,
    marginHorizontal: Spacing.lg,
    padding: Spacing.lg,
  },
  text: { fontSize: 16, lineHeight: 23, fontWeight: '400' },
  actions: { flexDirection: 'row', gap: Spacing.sm, marginHorizontal: Spacing.lg, marginTop: Spacing.md },
  action: { flex: 1 },
});
