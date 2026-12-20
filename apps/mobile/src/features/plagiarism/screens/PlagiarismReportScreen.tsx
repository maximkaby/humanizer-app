import { Stack, router } from 'expo-router';
import { Alert, ScrollView, Share, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/ui/app-text';
import { SectionHeader } from '@/components/ui/grouped-list';
import { Pill } from '@/components/ui/pill';
import { ScoreRing } from '@/components/ui/score-ring';
import { Colors, Spacing } from '@/constants/theme';
import { REPORT_TOOLBAR_HEIGHT, ReportToolbar } from '@/features/detector/components/report/ReportToolbar';
import { removeHistoryItem, type HistoryItem } from '@/features/history/historySlice';
import { usePdfExport } from '@/hooks/usePdfExport';
import { useTranslation } from '@/hooks/use-translation';
import type { PlagiarismResult } from '@/lib/ai';
import { formatDateTime } from '@/lib/format';
import { useAppDispatch } from '@/store/hooks';

import { MatchedText } from '../components/MatchedText';
import { NoSources } from '../components/NoSources';
import { SourceList } from '../components/SourceList';
import { StatStrip } from '../components/StatStrip';
import { buildPlagiarismReportHtml } from '../plagiarismReportHtml';
import { PLAGIARISM_COLORS, PLAGIARISM_SOFT_COLORS, PLAGIARISM_VERDICTS, getPlagiarismZone } from '../score';

type Props = { item: HistoryItem & { plagiarism: PlagiarismResult } };

/** Plagiarism Report: matched share, counts, the sources where the text was found. */
export function PlagiarismReportScreen({ item }: Props) {
  const { t, locale } = useTranslation();
  const insets = useSafeAreaInsets();
  const dispatch = useAppDispatch();
  const result = item.plagiarism;
  const { exportPdf, exporting } = usePdfExport(
    () => buildPlagiarismReportHtml(item.input, result, t, locale),
    result.checkedAt,
  );
  const zone = getPlagiarismZone(result.score);
  const verdict = t(PLAGIARISM_VERDICTS[zone]);

  const share = () =>
    Share.share({
      message: [
        `${t('report.plagiarism.title')}: ${result.score}% — ${verdict}`,
        ...result.sources.map((s) => `${s.percent}% · ${s.title}\n${s.url}`),
        t('report.generatedBy', { app: t('app.name') }),
      ].join('\n\n'),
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
      <Stack.Screen options={{ title: t('report.plagiarism.title') }} />
      <ScrollView
        style={styles.screen}
        contentContainerStyle={{ paddingBottom: insets.bottom + REPORT_TOOLBAR_HEIGHT + Spacing.xxl }}
        contentInsetAdjustmentBehavior="automatic">
        <View style={styles.hero}>
          <ScoreRing value={result.score} size={196} strokeWidth={14} color={PLAGIARISM_COLORS[zone]}>
            <AppText style={styles.score}>
              {result.score}
              <AppText style={styles.percent}>%</AppText>
            </AppText>
            <AppText color={Colors.textSecondary} style={styles.caption}>
              {t('report.plagiarism.matchedText')}
            </AppText>
          </ScoreRing>
          <View style={styles.pill}>
            <Pill label={verdict} color={PLAGIARISM_COLORS[zone]} softColor={PLAGIARISM_SOFT_COLORS[zone]} />
          </View>
          <AppText color={Colors.textSecondary} style={styles.caption}>
            {formatDateTime(new Date(result.checkedAt), locale)}
          </AppText>
        </View>

        <View style={styles.stats}>
          <StatStrip
            items={[
              { label: t('report.plagiarism.words'), value: result.totalWords },
              { label: t('report.plagiarism.matched'), value: result.matchedWords },
              { label: t('report.plagiarism.sources'), value: result.sources.length },
            ]}
          />
        </View>

        {result.matches.length > 0 && (
          <>
            <SectionHeader title={t('report.plagiarism.matchedTextHeader')} />
            <MatchedText
              text={item.input}
              matches={result.matches}
              highlight={PLAGIARISM_SOFT_COLORS[zone]}
              caption={t('report.plagiarism.matchedCaption', {
                matched: result.matchedWords,
                total: result.totalWords,
              })}
            />
          </>
        )}

        <SectionHeader title={t('report.plagiarism.sourcesHeader', { count: result.sources.length })} />
        {result.sources.length > 0 ? <SourceList sources={result.sources} /> : <NoSources />}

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
  hero: { alignItems: 'center', gap: Spacing.sm, paddingTop: Spacing.lg, paddingHorizontal: 20 },
  score: { fontSize: 56, lineHeight: 62, fontWeight: '800', letterSpacing: -1.5, fontVariant: ['tabular-nums'] },
  percent: { fontSize: 28, fontWeight: '800' },
  caption: { fontSize: 13, fontWeight: '500' },
  pill: { marginTop: Spacing.sm },
  stats: { marginTop: Spacing.xl },
  footer: { marginTop: Spacing.lg, marginHorizontal: 20 },
});
