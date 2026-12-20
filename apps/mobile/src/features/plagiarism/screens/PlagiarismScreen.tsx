import { nanoid } from '@reduxjs/toolkit';
import * as Clipboard from 'expo-clipboard';
import { router } from 'expo-router';
import { useState } from 'react';
import { Keyboard, Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { TabScreen } from '@/components/app-header';
import { AppText } from '@/components/ui/app-text';
import { CapsuleButton } from '@/components/ui/capsule-button';
import { GroupedList, ListRow } from '@/components/ui/grouped-list';
import { IconTile } from '@/components/ui/icon-tile';
import { Colors, Spacing } from '@/constants/theme';
import { DetectorInputCard } from '@/features/detector/components/DetectorInputCard';
import { RecentChecks } from '@/features/history/components/RecentChecks';
import { addHistoryItem } from '@/features/history/historySlice';
import { useAsyncAction } from '@/hooks/use-async-action';
import { useCheckAccess } from '@/hooks/useCheckAccess';
import { usePdfImport } from '@/hooks/usePdfImport';
import { useTranslation } from '@/hooks/use-translation';
import { ai, PLAGIARISM_MIN_WORDS } from '@/lib/ai';
import { countWords } from '@/lib/format';
import { useAppDispatch } from '@/store/hooks';

const MAX_CHARS = 10_000;

/** Plagiarism tab: text input, check, what is searched, recent checks. */
export default function PlagiarismScreen() {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const checkAccess = useCheckAccess();
  const [text, setText] = useState('');
  const { run, loading, error, reset } = useAsyncAction(ai.checkPlagiarism);
  const { pdf, pick: pickPdf, clear: clearPdf } = usePdfImport(MAX_CHARS);
  const input = pdf ? pdf.text : text;

  const words = countWords(input);
  const missingWords = PLAGIARISM_MIN_WORDS - words;
  const tooShort = words > 0 && missingWords > 0;
  const canCheck = words >= PLAGIARISM_MIN_WORDS && input.length <= MAX_CHARS && !loading;

  const check = async () => {
    Keyboard.dismiss();
    if (!checkAccess()) return;
    const result = await run({ text: input });
    if (!result) return;
    const id = nanoid();
    dispatch(
      addHistoryItem({
        id,
        tool: 'plagiarism',
        input,
        output: t('tools.plagiarism.score', { score: result.score }),
        plagiarism: result,
      }),
    );
    // Clears only what was checked: typed text stays when a PDF was checked
    if (pdf) clearPdf();
    else setText('');
    router.push(`/report/${id}`);
  };

  const paste = async () => {
    const clip = await Clipboard.getStringAsync();
    if (!clip) return;
    clearPdf();
    setText((prev) => (prev ? `${prev}\n${clip}` : clip).slice(0, MAX_CHARS));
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
          <DetectorInputCard
            value={text}
            onChangeText={setText}
            maxChars={MAX_CHARS}
            label={t('tools.plagiarism.inputTitle')}
            placeholder={t('tools.plagiarism.placeholder')}
            error={tooShort ? t('tools.plagiarism.moreWordsNeeded', { count: missingWords }) : undefined}
            onPdf={pickPdf}
            pdf={pdf}
            onRemovePdf={clearPdf}
            onPaste={paste}
          />
          <View style={styles.action}>
            <CapsuleButton
              title={t(loading ? 'tools.plagiarism.checking' : 'tools.plagiarism.action')}
              icon="plagiarism"
              onPress={check}
              disabled={!canCheck}
              loading={loading}
            />
            {/* A check with matches takes up to a minute: say so and let the user stop it */}
            {loading && (
              <View style={styles.wait}>
                <AppText color={Colors.textSecondary} style={styles.hint}>
                  {t('tools.plagiarism.wait')}
                </AppText>
                <Pressable accessibilityRole="button" onPress={reset} hitSlop={10}>
                  <AppText color={Colors.accent} style={styles.cancel}>
                    {t('tools.visual.cancel')}
                  </AppText>
                </Pressable>
              </View>
            )}
            {error != null && <AppText color={Colors.red}>{t('common.error')}</AppText>}
          </View>
        </View>

        <View style={styles.scope}>
          <GroupedList>
            <ListRow last leading={<IconTile icon="globe" color={Colors.blue} background={Colors.blueSoft} />}>
              <AppText style={styles.scopeTitle}>{t('tools.plagiarism.webScan')}</AppText>
              <AppText color={Colors.textSecondary} style={styles.scopeNote}>
                {t('tools.plagiarism.webScanNote')}
              </AppText>
            </ListRow>
          </GroupedList>
        </View>

        <RecentChecks tool="plagiarism" />
      </ScrollView>
    </TabScreen>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Colors.background },
  content: { paddingTop: Spacing.sm, paddingBottom: Spacing.xxl },
  top: { paddingHorizontal: Spacing.lg, gap: 14 },
  action: { gap: Spacing.sm },
  wait: { alignItems: 'center', gap: Spacing.xs },
  hint: { fontSize: 13, lineHeight: 18, textAlign: 'center' },
  cancel: { fontSize: 15, fontWeight: '600' },
  scope: { marginTop: Spacing.lg },
  scopeTitle: { fontSize: 16, fontWeight: '600' },
  scopeNote: { fontSize: 13, lineHeight: 18, marginTop: 2 },
});
