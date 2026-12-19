import * as Clipboard from 'expo-clipboard';
import { useState } from 'react';
import { Keyboard, ScrollView, StyleSheet, View } from 'react-native';

import { TabScreen } from '@/components/app-header';
import { AppText } from '@/components/ui/app-text';
import { CapsuleButton } from '@/components/ui/capsule-button';
import { Colors, Spacing } from '@/constants/theme';
import { addHistoryItem } from '@/features/history/historySlice';
import { useAsyncAction } from '@/hooks/use-async-action';
import { useCheckAccess } from '@/hooks/useCheckAccess';
import { useTranslation } from '@/hooks/use-translation';
import {
  ai,
  type Purpose,
  PURPOSES,
  type Readability,
  type Strength,
  STRENGTHS,
  type Tone,
  TONES,
} from '@/lib/ai';
import { useAppDispatch } from '@/store/hooks';

import { ModeSwitch, type RewriteMode } from '../components/ModeSwitch';
import { OptionChips } from '../components/OptionChips';
import { RewriteInputCard } from '../components/RewriteInputCard';
import { RewriteResult } from '../components/RewriteResult';
import { WritingLevelChips } from '../components/WritingLevelChips';

const MAX_CHARS = 10_000;
/** Same minimum as the reference app, for Humanize and Paraphrase. ZeroGPT's humanizer itself rejects under 50. */
const MIN_CHARS = 250;

// Purpose and Strength stay General Writing and Balanced for now; the pickers come back later.
const SHOW_PURPOSE_AND_STRENGTH = false;

/** Humanize tab: Humanize (writing level) / Paraphrase (tone), each with its own text and result. */
export default function HumanizerScreen() {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const checkAccess = useCheckAccess();
  const [mode, setMode] = useState<RewriteMode>('humanize');
  // Each mode keeps its own text and result, so switching modes loses nothing
  const [texts, setTexts] = useState<Record<RewriteMode, string>>({ humanize: '', paraphrase: '' });
  const [readability, setReadability] = useState<Readability>('university');
  const [purpose, setPurpose] = useState<Purpose>('generalWriting');
  const [strength, setStrength] = useState<Strength>('balanced');
  const [tone, setTone] = useState<Tone>('standard');
  const humanizeAction = useAsyncAction(ai.humanize);
  const paraphraseAction = useAsyncAction(ai.paraphrase);

  const humanize = mode === 'humanize';
  const text = texts[mode];
  const { data, loading, error } = humanize ? humanizeAction : paraphraseAction;
  const characters = text.trim().length;
  const canRun = characters >= MIN_CHARS && characters <= MAX_CHARS && !loading;

  const setText = (next: string) => setTexts((current) => ({ ...current, [mode]: next }));

  const submit = async () => {
    Keyboard.dismiss();
    if (!checkAccess()) return;
    const result = humanize
      ? await humanizeAction.run({ text, readability, purpose, strength })
      : await paraphraseAction.run({ text, tone });
    if (result) {
      dispatch(
        addHistoryItem({ tool: humanize ? 'humanizer' : 'paraphraser', input: text, output: result.text }),
      );
    }
  };

  const paste = async () => {
    // The mode the user tapped Paste in, even if they switch while the clipboard is read
    const pasteMode = mode;
    const clip = await Clipboard.getStringAsync();
    if (!clip) return;
    setTexts((current) => {
      const previous = current[pasteMode];
      return { ...current, [pasteMode]: (previous ? `${previous}\n${clip}` : clip).slice(0, MAX_CHARS) };
    });
  };

  return (
    <TabScreen>
      <ScrollView
        style={styles.screen}
        contentContainerStyle={styles.content}
        contentInsetAdjustmentBehavior="automatic"
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="interactive">
        <ModeSwitch value={mode} onChange={setMode} />

        <View style={styles.input}>
          <RewriteInputCard
            value={text}
            onChangeText={setText}
            maxChars={MAX_CHARS}
            minChars={MIN_CHARS}
            label={t(humanize ? 'tools.humanizer.inputHumanize' : 'tools.humanizer.inputParaphrase')}
            placeholder={t(humanize ? 'tools.humanizer.placeholderHumanize' : 'tools.humanizer.placeholderParaphrase')}
            onPaste={paste}
          />
        </View>

        {humanize ? (
          <>
            <WritingLevelChips value={readability} onChange={setReadability} />
            {SHOW_PURPOSE_AND_STRENGTH && (
              <>
                <OptionChips
                  title={t('tools.humanizer.purpose')}
                  options={PURPOSES.map((option) => ({ value: option, label: t(`tools.humanizer.purposes.${option}`) }))}
                  value={purpose}
                  onChange={setPurpose}
                />
                <OptionChips
                  title={t('tools.humanizer.strength')}
                  options={STRENGTHS.map((option) => ({ value: option, label: t(`tools.humanizer.strengths.${option}`) }))}
                  value={strength}
                  onChange={setStrength}
                />
              </>
            )}
          </>
        ) : (
          <OptionChips
            title={t('tools.humanizer.tone')}
            options={TONES.map((option) => ({ value: option, label: t(`tools.humanizer.tones.${option}`) }))}
            value={tone}
            onChange={setTone}
          />
        )}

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
