import { nanoid } from '@reduxjs/toolkit';
import * as Clipboard from 'expo-clipboard';
import { router } from 'expo-router';
import { useState } from 'react';
import { Keyboard, ScrollView, StyleSheet, View } from 'react-native';

import { TabScreen } from '@/components/app-header';
import { AppText } from '@/components/ui/app-text';
import { CapsuleButton } from '@/components/ui/capsule-button';
import { Colors, Spacing } from '@/constants/theme';
import { addHistoryItem } from '@/features/history/historySlice';
import { RecentChecks } from '@/features/history/components/RecentChecks';
import { useAsyncAction } from '@/hooks/use-async-action';
import { useCheckAccess } from '@/hooks/useCheckAccess';
import { useComingSoon } from '@/hooks/use-coming-soon';
import { useTranslation } from '@/hooks/use-translation';
import { ai } from '@/lib/ai';
import { useAppDispatch } from '@/store/hooks';

import { DetectorInputCard } from '../components/DetectorInputCard';

const MAX_CHARS = 10_000;

/** Text tab: text input, detection and recent scans. */
export default function DetectorScreen() {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const checkAccess = useCheckAccess();
  const soon = useComingSoon();
  const [text, setText] = useState('');
  const { run, loading, error } = useAsyncAction(ai.detect);

  const canDetect = text.trim().length > 0 && text.length <= MAX_CHARS && !loading;

  const detect = async () => {
    Keyboard.dismiss();
    if (!checkAccess()) return;
    const result = await run({ text });
    if (!result) return;
    const id = nanoid();
    dispatch(
      addHistoryItem({
        id,
        tool: 'detector',
        input: text,
        output: t('tools.detector.aiScore', { score: result.aiScore }),
        aiScore: result.aiScore,
        detection: result,
      }),
    );
    setText('');
    router.push(`/report/${id}`);
  };

  const paste = async () => {
    const clip = await Clipboard.getStringAsync();
    if (clip) setText((prev) => (prev ? `${prev}\n${clip}` : clip).slice(0, MAX_CHARS));
  };

  return (
    <TabScreen>
      <ScrollView
        style={styles.screen}
        contentContainerStyle={styles.content}
        contentInsetAdjustmentBehavior="automatic"
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="interactive">
        <View style={styles.top}>
          <DetectorInputCard value={text} onChangeText={setText} maxChars={MAX_CHARS} onPdf={soon} onPaste={paste} />
          <CapsuleButton
            title={t('tools.detector.action')}
            icon="sparkles"
            onPress={detect}
            disabled={!canDetect}
            loading={loading}
          />
          {error != null && <AppText color={Colors.red}>{t('common.error')}</AppText>}
        </View>

        <RecentChecks tool="detector" />
      </ScrollView>
    </TabScreen>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Colors.background },
  content: { paddingTop: Spacing.sm, paddingBottom: Spacing.xxl },
  top: { paddingHorizontal: Spacing.lg, gap: 14 },
});
