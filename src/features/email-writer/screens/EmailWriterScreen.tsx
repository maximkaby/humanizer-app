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
import { ai, EMAIL_TYPES, TONES, type EmailType, type OutputLanguage, type Tone } from '@/lib/ai';
import { useAppDispatch } from '@/store/hooks';

const MAX_WORDS = 300;

export default function EmailWriterScreen() {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const [points, setPoints] = useState('');
  const [tone, setTone] = useState<Tone>('general');
  const [type, setType] = useState<EmailType>('businessRequest');
  const [language, setLanguage] = useState<OutputLanguage>('auto');
  const { run, data, loading, error } = useAsyncAction(ai.writeEmail);

  const words = countWords(points);

  const submit = async () => {
    Keyboard.dismiss();
    const result = await run({ points, tone, type, language });
    if (result) dispatch(addHistoryItem({ tool: 'emailWriter', input: points, output: result.text }));
  };

  return (
    <ToolScreen
      action={{
        title: t('tools.emailWriter.action'),
        icon: 'mail',
        onPress: submit,
        loading,
        disabled: words === 0 || words > MAX_WORDS,
      }}>
      <TextInputCard
        value={points}
        onChangeText={setPoints}
        placeholder={t('tools.emailWriter.placeholder')}
        maxWords={MAX_WORDS}
      />
      <View style={styles.section}>
        <AppText variant="headline">{t('common.chooseTone')}</AppText>
        <ChipGroup options={TONES} value={tone} onChange={setTone} getLabel={(v) => t(`tones.${v}`)} />
      </View>
      <View style={styles.section}>
        <AppText variant="headline">{t('tools.emailWriter.chooseType')}</AppText>
        <ChipGroup
          options={EMAIL_TYPES}
          value={type}
          onChange={setType}
          getLabel={(v) => t(`emailTypes.${v}`)}
        />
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
