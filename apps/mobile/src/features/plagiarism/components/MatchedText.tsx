import { StyleSheet, View, type ColorValue } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { Colors, Spacing } from '@/constants/theme';
import type { TextRange } from '@/lib/ai';

import { toParts } from '../textParts';

type Props = { text: string; matches: TextRange[]; highlight: ColorValue; caption: string };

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
