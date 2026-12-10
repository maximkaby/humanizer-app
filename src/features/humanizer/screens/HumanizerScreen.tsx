import { useState } from 'react';
import { Keyboard } from 'react-native';

import { TabScreen } from '@/components/app-header';
import { ToolScreen } from '@/components/tool-screen';
import { AppText } from '@/components/ui/app-text';
import { LanguageSelect } from '@/components/ui/language-select';
import { ResultCard } from '@/components/ui/result-card';
import { TextInputCard, countWords } from '@/components/ui/text-input-card';
import { Colors } from '@/constants/theme';
import { addHistoryItem } from '@/features/history/historySlice';
import { useAsyncAction } from '@/hooks/use-async-action';
import { useTranslation } from '@/hooks/use-translation';
import { ai, type OutputLanguage } from '@/lib/ai';
import { useAppDispatch } from '@/store/hooks';

const MAX_WORDS = 500;

export default function HumanizerScreen() {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const [text, setText] = useState('');
  const [language, setLanguage] = useState<OutputLanguage>('auto');
  const { run, data, loading, error } = useAsyncAction(ai.humanize);

  const words = countWords(text);

  const submit = async () => {
    Keyboard.dismiss();
    const result = await run({ text, language });
    if (result) dispatch(addHistoryItem({ tool: 'humanizer', input: text, output: result.text }));
  };

  return (
    <TabScreen>
      <ToolScreen
        action={{
          title: t('tools.humanizer.action'),
          icon: 'humanizer',
          onPress: submit,
          loading,
          disabled: words === 0 || words > MAX_WORDS,
        }}>
        <TextInputCard
          value={text}
          onChangeText={setText}
          placeholder={t('tools.humanizer.placeholder')}
          maxWords={MAX_WORDS}
        />
        <LanguageSelect value={language} onChange={setLanguage} />
        {error != null && <AppText color={Colors.red}>{t('common.error')}</AppText>}
        {data && <ResultCard text={data.text} />}
      </ToolScreen>
    </TabScreen>
  );
}
