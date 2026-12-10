import { useState } from 'react';
import { Keyboard, StyleSheet, View } from 'react-native';

import { ToolScreen } from '@/components/tool-screen';
import { AppText } from '@/components/ui/app-text';
import { ChipGroup } from '@/components/ui/chip-group';
import { LanguageSelect } from '@/components/ui/language-select';
import { ResultCard } from '@/components/ui/result-card';
import { TextInputCard, countWords } from '@/components/ui/text-input-card';
import { Colors, Spacing } from '@/constants/theme';
import { addHistoryItem } from '@/features/history/historySlice';
import { useAsyncAction } from '@/hooks/use-async-action';
import { useTranslation } from '@/hooks/use-translation';
import { ai, TONES, type OutputLanguage, type Tone } from '@/lib/ai';
import { useAppDispatch } from '@/store/hooks';

const MAX_WORDS = 500;

export default function ParaphraserScreen() {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const [text, setText] = useState('');
  const [tone, setTone] = useState<Tone>('general');
  const [language, setLanguage] = useState<OutputLanguage>('auto');
  const { run, data, loading, error } = useAsyncAction(ai.paraphrase);

  const words = countWords(text);

  const submit = async () => {
    Keyboard.dismiss();
    const result = await run({ text, tone, language });
    if (result) dispatch(addHistoryItem({ tool: 'paraphraser', input: text, output: result.text }));
  };

  return (
    <ToolScreen
      action={{
        title: t('tools.paraphraser.action'),
        icon: 'paraphrase',
        onPress: submit,
        loading,
        disabled: words === 0 || words > MAX_WORDS,
      }}>
      <TextInputCard
        value={text}
        onChangeText={setText}
        placeholder={t('tools.paraphraser.placeholder')}
        maxWords={MAX_WORDS}
      />
      <View style={styles.section}>
        <AppText variant="headline">{t('common.chooseTone')}</AppText>
        <ChipGroup options={TONES} value={tone} onChange={setTone} getLabel={(v) => t(`tones.${v}`)} />
      </View>
      <LanguageSelect value={language} onChange={setLanguage} />
      {error != null && <AppText color={Colors.red}>{t('common.error')}</AppText>}
      {data && <ResultCard text={data.text} />}
    </ToolScreen>
  );
}

const styles = StyleSheet.create({
  section: { gap: Spacing.sm },
});
