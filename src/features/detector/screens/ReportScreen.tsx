import { router, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useMemo } from 'react';
import { Alert, ScrollView, Share, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/ui/app-text';
import { GroupedList, SectionHeader } from '@/components/ui/grouped-list';
import { GlassToolbar, ToolbarButton } from '@/components/ui/glass-toolbar';
import { MeterRow } from '@/components/ui/meter-row';
import { Colors, Spacing } from '@/constants/theme';
import { removeHistoryItem, setDetectionAnalysis } from '@/features/history/historySlice';
import { useAsyncAction } from '@/hooks/use-async-action';
import { useComingSoon } from '@/hooks/use-coming-soon';
import { useTranslation } from '@/hooks/use-translation';
import { ai } from '@/lib/ai';
import { useAppDispatch, useAppSelector } from '@/store/hooks';

import { InDepthAnalysis } from '../components/report/InDepthAnalysis';
import { ReportHero } from '../components/report/ReportHero';
import { SentenceList } from '../components/report/SentenceList';
import { getDetailedScores } from '../detailedScores';
import { ZONE_COLORS, ZONE_VERDICTS, getScoreZone } from '../score';

/** Analysis Report: score, detailed scores, sentence breakdown, in-depth analysis. */
export default function ReportScreen() {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const dispatch = useAppDispatch();
  const soon = useComingSoon();
  const { id } = useLocalSearchParams<{ id: string }>();
  const item = useAppSelector((s) => s.history.items.find((i) => i.id === id));
  const result = item?.detection;

  const fixedScores = item?.detailedScores;
  const aiSentences = result ? result.sentences.filter((x) => x.label === 'ai').length : 0;
  const detailed = useMemo(
    () => (result ? getDetailedScores(result, fixedScores) : []),
    [result, fixedScores],
  );

  // In-Depth Analysis is a separate request: load it once and keep it in history.
  const { run: runAnalyze, loading: analyzing, error: analyzeError } = useAsyncAction(ai.analyze);
  const loadAnalysis = useCallback(async () => {
    if (!item || !result) return;
    const res = await runAnalyze({ text: item.input, aiScore: result.aiScore, sentences: result.sentences });
    if (res) dispatch(setDetectionAnalysis({ id: item.id, analysis: res.summary }));
  }, [dispatch, item, result, runAnalyze]);

  const needsAnalysis = result != null && !result.analysis;
  useEffect(() => {
    if (needsAnalysis) loadAnalysis();
    // Only when the report opens: a failed request is retried by the user, not in a loop.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  if (!item || !result) {
    return (
      <View style={styles.screen}>
        <AppText color={Colors.textSecondary} style={styles.empty}>
          {t('report.notFound')}
        </AppText>
      </View>
    );
  }

  const share = () =>
    Share.share({
      message: [
        `${t('report.title')}: ${result.aiScore}% — ${t(ZONE_VERDICTS[result.verdict])}`,
        result.analysis,
        t('report.generatedBy', { app: t('app.name') }),
      ]
        .filter(Boolean)
        .join('\n\n'),
    });

  const remove = () =>
    Alert.alert(t('report.deleteTitle'), t('report.deleteMessage'), [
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
    <View style={styles.screen}>
      <ScrollView
        style={styles.screen}
        contentContainerStyle={{ paddingBottom: insets.bottom + TOOLBAR_HEIGHT + Spacing.xxl }}
        contentInsetAdjustmentBehavior="automatic">
        <ReportHero result={result} />

        <SectionHeader title={t('report.detailedScores')} />
        <GroupedList>
          {detailed.map((m, i) => (
            <MeterRow
              key={m.key}
              label={t(m.label)}
              value={m.score}
              color={ZONE_COLORS[getScoreZone(m.score)]}
              last={i === detailed.length - 1}
            />
          ))}
        </GroupedList>

        <SectionHeader title={t('report.sentencesSummary', { ai: aiSentences, total: result.sentences.length })} />
        <SentenceList sentences={result.sentences} />

        <SectionHeader title={t('report.inDepthAnalysis')} />
        <InDepthAnalysis
          analysis={result.analysis}
          loading={analyzing}
          failed={analyzeError != null}
          onRetry={loadAnalysis}
        />

        <AppText variant="caption" color={Colors.textSecondary} style={styles.footer}>
          {t('report.generatedBy', { app: t('app.name') })}
        </AppText>
      </ScrollView>

      <View style={[styles.toolbar, { bottom: insets.bottom + Spacing.sm }]} pointerEvents="box-none">
        <GlassToolbar>
          <ToolbarButton icon="upload" label={t('report.share')} onPress={share} />
          {/* PDF export needs a native module (expo-print); comes later */}
          <ToolbarButton icon="download" label={t('report.pdf')} onPress={soon} />
          <ToolbarButton icon="trash" label={t('report.delete')} onPress={remove} tint={Colors.red} showLabel={false} />
        </GlassToolbar>
      </View>
    </View>
  );
}

const TOOLBAR_HEIGHT = 60;

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Colors.background },
  footer: { marginTop: Spacing.lg, marginHorizontal: 20 },
  toolbar: { position: 'absolute', left: 0, right: 0, alignItems: 'center' },
  empty: { textAlign: 'center', marginTop: Spacing.xxl, paddingHorizontal: Spacing.lg },
});
