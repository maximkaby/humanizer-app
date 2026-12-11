import { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { GroupedList, ListRow } from '@/components/ui/grouped-list';
import { Icon } from '@/components/ui/icon';
import { Colors } from '@/constants/theme';
import { useTranslation } from '@/hooks/use-translation';
import type { DetectionLabel, DetectionSentence } from '@/lib/ai';
import type { TranslationKey } from '@/lib/i18n';

import { ZONE_COLORS } from '../../score';

const COLLAPSED_COUNT = 5;

const LABELS: Record<DetectionLabel, TranslationKey> = {
  ai: 'report.sentenceLabel.ai',
  mixed: 'report.sentenceLabel.mixed',
  human: 'report.sentenceLabel.human',
};

const LABEL_RANK: Record<DetectionLabel, number> = { ai: 2, mixed: 1, human: 0 };

/** Most AI-like sentences first. Without per-sentence scores, sort by label. */
function byAiLikelihood(a: DetectionSentence, b: DetectionSentence) {
  return LABEL_RANK[b.label] - LABEL_RANK[a.label] || (b.score ?? 0) - (a.score ?? 0);
}

/** Sentence breakdown: first 5 rows, "Show all" expands the rest in place. */
export function SentenceList({ sentences }: { sentences: DetectionSentence[] }) {
  const { t } = useTranslation();
  const [expanded, setExpanded] = useState(false);
  const sorted = useMemo(() => [...sentences].sort(byAiLikelihood), [sentences]);
  const canExpand = !expanded && sorted.length > COLLAPSED_COUNT;
  const visible = canExpand ? sorted.slice(0, COLLAPSED_COUNT) : sorted;

  return (
    <GroupedList>
      {visible.map((s, i) => {
        const color = ZONE_COLORS[s.label];
        return (
          <ListRow
            key={i}
            last={!canExpand && i === visible.length - 1}
            leading={<View style={[styles.dot, { backgroundColor: color }]} />}>
            <AppText style={styles.text}>{s.text}</AppText>
            <AppText color={color} style={styles.label}>
              {t(LABELS[s.label])}
              {/* The percentage is shown only if the provider returned it */}
              {s.score != null ? ` · ${s.score}%` : ''}
            </AppText>
          </ListRow>
        );
      })}
      {canExpand && (
        <ListRow last onPress={() => setExpanded(true)} trailing={<Icon name="chevronRight" size={14} color={Colors.textMuted} />}>
          <AppText color={Colors.accent} style={styles.text}>
            {t('report.showAll', { count: sorted.length })}
          </AppText>
        </ListRow>
      )}
    </GroupedList>
  );
}

const styles = StyleSheet.create({
  dot: { width: 10, height: 10, borderRadius: 5, alignSelf: 'flex-start', marginTop: 6 },
  text: { fontSize: 16, lineHeight: 22, fontWeight: '400' },
  label: { fontSize: 13, fontWeight: '600', marginTop: 2 },
});
