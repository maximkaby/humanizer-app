import { Stack, router } from 'expo-router';
import { Alert, Pressable, ScrollView, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/ui/app-text';
import { Icon } from '@/components/ui/icon';
import { Colors, Spacing } from '@/constants/theme';
import { removeHistoryItem, type HistoryItem } from '@/features/history/historySlice';
import { useTranslation } from '@/hooks/use-translation';
import { countWords, formatDateTime, formatNumber } from '@/lib/format';
import type { TranslationKey } from '@/lib/i18n';
import { useAppDispatch } from '@/store/hooks';

import { RewriteResult } from '../components/RewriteResult';

type Props = { item: HistoryItem };

/** Saved Humanize or Paraphrase record: the result, then the original text. */
export function RewriteReportScreen({ item }: Props) {
  const { t, locale } = useTranslation();
  const insets = useSafeAreaInsets();
  const dispatch = useAppDispatch();
  const paraphrased = item.tool === 'paraphraser';

  const remove = () =>
    Alert.alert(t('tools.humanizer.saved.deleteTitle'), t('tools.humanizer.saved.deleteMessage'), [
      { text: t('report.cancel'), style: 'cancel' },
      {
        text: t('report.delete'),
        style: 'destructive',
        onPress: () => {
          router.back();
          dispatch(removeHistoryItem(item.id));
        },
      },
    ]);

  return (
    <>
      <Stack.Screen
        options={{
          title: t(paraphrased ? 'tools.humanizer.saved.titleParaphrased' : 'tools.humanizer.saved.titleHumanized'),
          headerRight: () => (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t('report.delete')}
              onPress={remove}
              hitSlop={8}
              style={styles.delete}>
              <Icon name="trash" size={20} color={Colors.red} />
            </Pressable>
          ),
        }}
      />
      <ScrollView
        style={styles.screen}
        contentContainerStyle={{ paddingBottom: insets.bottom + Spacing.xxl }}
        contentInsetAdjustmentBehavior="automatic">
        <AppText color={Colors.textSecondary} style={styles.date}>
          {formatDateTime(new Date(item.createdAt), locale)}
        </AppText>
        <RewriteResult title={sectionTitle('tools.humanizer.saved.result', item.output, t)} text={item.output} />
        <RewriteResult
          title={sectionTitle('tools.humanizer.saved.original', item.input, t)}
          text={item.input.trim()}
          canShare={false}
        />
      </ScrollView>
    </>
  );
}

/** "Result · 55 words · 270 chars", counted like on the Humanize tab */
function sectionTitle(label: TranslationKey, text: string, t: ReturnType<typeof useTranslation>['t']) {
  const counter = t('tools.humanizer.counter', {
    words: formatNumber(countWords(text)),
    chars: formatNumber(text.trim().length),
  });
  return `${t(label)} · ${counter}`;
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Colors.background },
  date: { marginTop: Spacing.sm, fontSize: 13, fontWeight: '500', textAlign: 'center' },
  delete: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
});
