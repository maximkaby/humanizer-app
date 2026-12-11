import { StyleSheet, View, type ColorValue } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { Colors, Spacing } from '@/constants/theme';
import type { TextRange } from '@/lib/ai';

type Props = { text: string; matches: TextRange[]; highlight: ColorValue; caption: string };

/** Split the text into plain and matched parts, in order. Overlapping or broken ranges are skipped. */
function toParts(text: string, matches: TextRange[]) {
  const parts: { text: string; matched: boolean }[] = [];
  let at = 0;
  for (const { start, end } of [...matches].sort((a, b) => a.start - b.start)) {
    if (start < at || end <= start || end > text.length) continue;
    if (start > at) parts.push({ text: text.slice(at, start), matched: false });
    parts.push({ text: text.slice(start, end), matched: true });
    at = end;
  }
  if (at < text.length) parts.push({ text: text.slice(at), matched: false });
  return parts;
}

/** The checked text in a white block, with the parts found online highlighted. */
export function MatchedText({ text, matches, highlight, caption }: Props) {
  return (
    <View style={styles.block}>
      <AppText style={styles.text}>
        {toParts(text, matches).map((p, i) =>
          p.matched ? (
            <AppText key={i} style={[styles.text, { backgroundColor: highlight }]}>
              {p.text}
            </AppText>
          ) : (
            p.text
          ),
        )}
      </AppText>
      <AppText color={Colors.textSecondary} style={styles.caption}>
        {caption}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  block: {
    backgroundColor: Colors.surface,
    borderRadius: 20,
    marginHorizontal: Spacing.lg,
    padding: Spacing.lg,
    gap: Spacing.md,
  },
  text: { fontSize: 16, lineHeight: 23, fontWeight: '400' },
  caption: { fontSize: 13 },
});
