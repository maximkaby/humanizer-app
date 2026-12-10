import * as Clipboard from 'expo-clipboard';
import { useState } from 'react';
import { Keyboard, ScrollView, StyleSheet, View } from 'react-native';

import { TabScreen } from '@/components/app-header';
import { AppText } from '@/components/ui/app-text';
import { CapsuleButton } from '@/components/ui/capsule-button';
import { Colors, Spacing } from '@/constants/theme';
import { addHistoryItem } from '@/features/history/historySlice';
import { useAsyncAction } from '@/hooks/use-async-action';
import { useTranslation } from '@/hooks/use-translation';
import { ai, type Readability, type RewriteInput } from '@/lib/ai';
import { useAppDispatch } from '@/store/hooks';

import { ModeSwitch, type RewriteMode } from '../components/ModeSwitch';
import { RewriteInputCard } from '../components/RewriteInputCard';
import { RewriteResult } from '../components/RewriteResult';
import { WritingLevelChips } from '../components/WritingLevelChips';

const MAX_CHARS = 10_000;

const rewrite = ({ mode, ...input }: RewriteInput & { mode: RewriteMode }) =>
  mode === 'humanize' ? ai.humanize(input) : ai.paraphrase(input);

/** Humanize tab: Humanize / Paraphrase, writing level and the result below. */
export default function HumanizerScreen() {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const [mode, setMode] = useState<RewriteMode>('humanize');
  const [text, setText] = useState('');
  const [readability, setReadability] = useState<Readability>('college');
  const { run, data, loading, error, reset } = useAsyncAction(rewrite);

  const humanize = mode === 'humanize';
  const canRun = text.trim().length > 0 && text.length <= MAX_CHARS && !loading;

  const changeMode = (next: RewriteMode) => {
    if (next === mode) return;
    // Drops the shown result and any request still running for the old mode
    reset();
    setMode(next);
  };

  const submit = async () => {
    Keyboard.dismiss();
    const result = await run({ mode, text, readability });
    if (result) {
      dispatch(
        addHistoryItem({ tool: humanize ? 'humanizer' : 'paraphraser', input: text, output: result.text }),
      );
    }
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
        <ModeSwitch value={mode} onChange={changeMode} />

        <View style={styles.input}>
          <RewriteInputCard
            value={text}
            onChangeText={setText}
            maxChars={MAX_CHARS}
            label={t(humanize ? 'tools.humanizer.inputHumanize' : 'tools.humanizer.inputParaphrase')}
            placeholder={t(humanize ? 'tools.humanizer.placeholderHumanize' : 'tools.humanizer.placeholderParaphrase')}
            onPaste={paste}
          />
        </View>

        <WritingLevelChips value={readability} onChange={setReadability} />

        <View style={styles.action}>
          <CapsuleButton
            title={t(humanize ? 'tools.humanizer.actionHumanize' : 'tools.humanizer.actionParaphrase')}
            icon="sparkles"
            onPress={submit}
            disabled={!canRun}
            loading={loading}
          />
          {error != null && <AppText color={Colors.red}>{t('common.error')}</AppText>}
        </View>

        {data && (
          <RewriteResult
            title={t(humanize ? 'tools.humanizer.resultHumanized' : 'tools.humanizer.resultParaphrased')}
            text={data.text}
          />
        )}
      </ScrollView>
    </TabScreen>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Colors.background },
  content: { paddingTop: Spacing.sm, paddingBottom: Spacing.xxl },
  input: { marginTop: Spacing.md },
  action: { marginTop: Spacing.lg, marginHorizontal: Spacing.lg, gap: Spacing.md },
});
