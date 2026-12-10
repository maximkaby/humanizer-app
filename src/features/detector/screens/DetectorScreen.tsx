import { useState } from 'react';
import { Keyboard } from 'react-native';

import { ToolScreen } from '@/components/tool-screen';
import { AppText } from '@/components/ui/app-text';
import { TextInputCard, countWords } from '@/components/ui/text-input-card';
import { Colors } from '@/constants/theme';
import { addHistoryItem } from '@/features/history/historySlice';
import { useAsyncAction } from '@/hooks/use-async-action';
import { useTranslation } from '@/hooks/use-translation';
import { ai } from '@/lib/ai';
import { useAppDispatch } from '@/store/hooks';

import { DetectionSummary } from '../components/DetectionSummary';

const MAX_WORDS = 100;

export default function DetectorScreen() {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const [text, setText] = useState('');
  const { run, data, loading, error } = useAsyncAction(ai.detect);

  const words = countWords(text);

  const submit = async () => {
    Keyboard.dismiss();
    const result = await run({ text });
    if (result) {
      dispatch(
        addHistoryItem({
          tool: 'detector',
          input: text,
          output: t('tools.detector.aiScore', { score: result.aiScore }),
          aiScore: result.aiScore,
        }),
      );
    }
  };

  return (
    <ToolScreen
      action={{
        title: t('tools.detector.action'),
        icon: 'search',
        onPress: submit,
        loading,
        disabled: words === 0 || words > MAX_WORDS,
      }}>
      <TextInputCard
        value={text}
        onChangeText={setText}
        placeholder={t('tools.detector.placeholder')}
        maxWords={MAX_WORDS}
      />
      {error != null && <AppText color={Colors.red}>{t('common.error')}</AppText>}
      {data && <DetectionSummary result={data} />}
    </ToolScreen>
  );
}
