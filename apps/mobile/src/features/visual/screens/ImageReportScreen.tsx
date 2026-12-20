import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useCallback, useEffect } from 'react';
import { Alert, ScrollView, Share, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/ui/app-text';
import { GlassPill } from '@/components/ui/glass-pill';
import { SectionHeader } from '@/components/ui/grouped-list';
import { ScoreRing } from '@/components/ui/score-ring';
import { Colors, Spacing } from '@/constants/theme';
import { InDepthAnalysis } from '@/features/detector/components/report/InDepthAnalysis';
import { REPORT_TOOLBAR_HEIGHT, ReportToolbar } from '@/features/detector/components/report/ReportToolbar';
import { ZONE_COLORS, ZONE_VERDICTS } from '@/features/detector/score';
import { deleteHistoryImage } from '@/features/history/historyImages';
import { removeHistoryItem, setImageAnalysis, type HistoryItem } from '@/features/history/historySlice';
import { useAsyncAction } from '@/hooks/use-async-action';
import { usePdfExport } from '@/hooks/usePdfExport';
import { useTranslation } from '@/hooks/use-translation';
import { ai, type ImageDetectionResult, type ImageInput } from '@/lib/ai';
import { formatDateTime } from '@/lib/format';
import { useAppDispatch } from '@/store/hooks';

import { ImageSignals } from '../components/ImageSignals';
import { buildImageReportHtml } from '../imageReportHtml';

type Props = { item: HistoryItem & { image: ImageInput; imageDetection: ImageDetectionResult } };

/** Analysis Report for an image: photo with verdict, score, signals, in-depth analysis. */
export function ImageReportScreen({ item }: Props) {
  const { t, locale } = useTranslation();
  const insets = useSafeAreaInsets();
  const dispatch = useAppDispatch();
  const { image, imageDetection: result } = item;
  const { exportPdf, exporting } = usePdfExport(() => buildImageReportHtml(image, result, t, locale), result.checkedAt);
  const zoneColor = ZONE_COLORS[result.verdict];
  const verdict = t(ZONE_VERDICTS[result.verdict]);

  // In-Depth Analysis is a separate request: load it once and keep it in history.
  const { run, loading, error } = useAsyncAction(ai.analyzeImage);
  const loadAnalysis = useCallback(async () => {
    const res = await run({ image, result });
    if (res) dispatch(setImageAnalysis({ id: item.id, analysis: res.summary }));
  }, [dispatch, image, item.id, result, run]);

  useEffect(() => {
    if (!result.analysis) loadAnalysis();
    // Only when the report opens: a failed request is retried by the user, not in a loop.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [item.id]);

  const share = () =>
    Share.share({
      message: [
        `${t('report.title')}: ${result.aiScore}% — ${verdict}`,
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
          deleteHistoryImage(image);
        },
      },
    ]);

  const meta = [
    formatDateTime(new Date(result.checkedAt), locale),
    image.width && image.height ? `${image.width}×${image.height}` : null,
  ]
    .filter(Boolean)
    .join(' · ');

  return (
    <View style={styles.screen}>
      <ScrollView
        style={styles.screen}
        contentContainerStyle={{ paddingBottom: insets.bottom + REPORT_TOOLBAR_HEIGHT + Spacing.xxl }}
        contentInsetAdjustmentBehavior="automatic">
        <View style={styles.photoWrap}>
          <Image source={{ uri: image.uri }} style={styles.photo} contentFit="cover" accessibilityLabel={image.name} />
          <GlassPill label={verdict} color={zoneColor} style={styles.photoPill} />
        </View>

        <View style={styles.summary}>
          <ScoreRing value={result.aiScore} size={112} strokeWidth={9} color={zoneColor}>
            <AppText style={styles.score}>
              {result.aiScore}
              <AppText style={styles.percent}>%</AppText>
            </AppText>
          </ScoreRing>
          <View style={styles.summaryText}>
            <AppText color={Colors.textSecondary} style={styles.caption}>
              {t('report.aiProbability')}
            </AppText>
            <AppText style={styles.verdict}>{verdict}</AppText>
            {result.sourceModel && (
              <AppText color={Colors.textSecondary} style={styles.madeWith}>
                {t('report.image.madeWith', { model: result.sourceModel.label })}
              </AppText>
            )}
            <AppText color={Colors.textSecondary} style={styles.caption}>
              {meta}
            </AppText>
          </View>
        </View>

        <SectionHeader title={t('report.image.signals')} />
        <ImageSignals result={result} />
        <AppText color={Colors.textSecondary} style={styles.note}>
          {result.detectionStep !== undefined && result.detectionStep < 3
            ? t('report.image.stoppedEarly', { step: result.detectionStep })
            : t('report.image.signalsNote')}
        </AppText>

        <SectionHeader title={t('report.inDepthAnalysis')} />
        <InDepthAnalysis
          analysis={result.analysis}
          loading={loading}
          failed={error != null}
          onRetry={loadAnalysis}
          loadingLabel={t('report.image.analyzing')}
        />

        <AppText variant="caption" color={Colors.textSecondary} style={styles.footer}>
          {t('report.generatedBy', { app: t('app.name') })}
        </AppText>
      </ScrollView>

      <ReportToolbar onShare={share} onPdf={exportPdf} exporting={exporting} onDelete={remove} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Colors.background },
  photoWrap: { marginTop: Spacing.md, marginHorizontal: Spacing.lg },
  photo: { width: '100%', aspectRatio: 4 / 3, borderRadius: 22, backgroundColor: Colors.track },
  photoPill: { position: 'absolute', left: Spacing.md, bottom: Spacing.md },
  summary: { flexDirection: 'row', alignItems: 'center', gap: 18, marginTop: 22, marginHorizontal: 20 },
  summaryText: { flex: 1, gap: Spacing.xs },
  score: { fontSize: 34, lineHeight: 40, fontWeight: '800', letterSpacing: -1, fontVariant: ['tabular-nums'] },
  percent: { fontSize: 18, fontWeight: '800' },
  verdict: { fontSize: 22, lineHeight: 27, fontWeight: '800' },
  madeWith: { fontSize: 14 },
  caption: { fontSize: 13, fontWeight: '500' },
  note: { fontSize: 12, lineHeight: 16, marginTop: Spacing.sm, marginHorizontal: 20 },
  footer: { marginTop: Spacing.lg, marginHorizontal: 20 },
});
