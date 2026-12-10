import { useState } from 'react';
import { Keyboard, StyleSheet } from 'react-native';

import { ToolScreen } from '@/components/tool-screen';
import { AppText } from '@/components/ui/app-text';
import { ResultCard } from '@/components/ui/result-card';
import { TextInputCard, countWords } from '@/components/ui/text-input-card';
import { Colors } from '@/constants/theme';
import { addHistoryItem } from '@/features/history/historySlice';
import { useAsyncAction } from '@/hooks/use-async-action';
import { useTranslation } from '@/hooks/use-translation';
import { ai } from '@/lib/ai';
import { useAppDispatch } from '@/store/hooks';

const MAX_WORDS = 2000;

export default function GrammarScreen() {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const [text, setText] = useState('');
  const { run, data, loading, error } = useAsyncAction(ai.fixGrammar);

  const words = countWords(text);

  const submit = async () => {
    Keyboard.dismiss();
    const result = await run({ text });
    if (result) dispatch(addHistoryItem({ tool: 'grammar', input: text, output: result.text }));
  };

  return (
    <ToolScreen
      action={{
        title: t('tools.grammar.action'),
        onPress: submit,
        loading,
        disabled: words === 0 || words > MAX_WORDS,
      }}>
      <TextInputCard
        value={text}
        onChangeText={setText}
        placeholder={t('tools.grammar.placeholder')}
        maxWords={MAX_WORDS}
      />
      {error != null && <AppText color={Colors.red}>{t('common.error')}</AppText>}
      {data && <ResultCard text={data.text} />}
      <AppText variant="caption" color={Colors.textMuted} style={styles.footnote}>
        {t('tools.grammar.footnote')}
      </AppText>
    </ToolScreen>
  );
}

const styles = StyleSheet.create({
  footnote: { textAlign: 'center' },
});
