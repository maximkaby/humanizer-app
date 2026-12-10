import { nanoid } from '@reduxjs/toolkit';
import * as Clipboard from 'expo-clipboard';
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Keyboard, ScrollView, StyleSheet, View } from 'react-native';

import { TabScreen } from '@/components/app-header';
import { AppText } from '@/components/ui/app-text';
import { Colors, Spacing } from '@/constants/theme';
import { addHistoryItem } from '@/features/history/historySlice';
import { HistoryRow } from '@/features/history/components/HistoryRow';
import { useAsyncAction } from '@/hooks/use-async-action';
import { useComingSoon } from '@/hooks/use-coming-soon';
import { useTranslation } from '@/hooks/use-translation';
import { ai } from '@/lib/ai';
import { useAppDispatch, useAppSelector } from '@/store/hooks';

import { DetectorInputCard } from '../components/DetectorInputCard';

const MAX_CHARS = 10_000;
const RECENT_LIMIT = 5;

/** Вкладка Text: ввод текста, проверка и последние проверки. */
export default function DetectorScreen() {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const soon = useComingSoon();
  const [text, setText] = useState('');
  const { run, loading, error } = useAsyncAction(ai.detect);

  const history = useAppSelector((s) => s.history.items);
  const recent = useMemo(
    () => history.filter((i) => i.tool === 'detector').slice(0, RECENT_LIMIT),
    [history],
  );

  const canDetect = text.trim().length > 0 && text.length <= MAX_CHARS && !loading;

  const detect = async () => {
    Keyboard.dismiss();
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
        <DetectorInputCard
          value={text}
          onChangeText={setText}
          maxChars={MAX_CHARS}
          loading={loading}
          canDetect={canDetect}
          onDetect={detect}
          onPdf={soon}
          onPaste={paste}
        />

        {error != null && <AppText color={Colors.red}>{t('common.error')}</AppText>}

        {recent.length > 0 && (
          <View style={styles.recent}>
            <AppText variant="caption" color={Colors.textMuted} style={styles.sectionTitle}>
              {t('tools.detector.recentScans')}
            </AppText>
            {recent.map((item) => (
              <HistoryRow key={item.id} item={item} onPress={() => router.push(`/report/${item.id}`)} />
            ))}
          </View>
        )}
      </ScrollView>
    </TabScreen>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Colors.background },
  content: { padding: Spacing.lg, gap: Spacing.xl },
  recent: { gap: Spacing.sm },
  sectionTitle: { paddingHorizontal: Spacing.xs },
});
