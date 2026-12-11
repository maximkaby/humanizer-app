import { StyleSheet, Text, type ColorValue, type TextProps } from 'react-native';

import { Colors } from '@/constants/theme';

type Variant = 'largeTitle' | 'title' | 'headline' | 'body' | 'caption' | 'overline';

export type AppTextProps = TextProps & {
  variant?: Variant;
  color?: ColorValue;
};

export function AppText({ variant = 'body', color = Colors.text, style, ...rest }: AppTextProps) {
  return <Text style={[styles[variant], { color }, style]} {...rest} />;
}

const styles = StyleSheet.create({
  largeTitle: { fontSize: 30, lineHeight: 36, fontWeight: '800' },
  title: { fontSize: 20, lineHeight: 26, fontWeight: '700' },
  headline: { fontSize: 16, lineHeight: 21, fontWeight: '700' },
  body: { fontSize: 15, lineHeight: 21, fontWeight: '500' },
  caption: { fontSize: 12, lineHeight: 16, fontWeight: '500' },
  overline: { fontSize: 12, lineHeight: 16, fontWeight: '700', letterSpacing: 1, textTransform: 'uppercase' },
});
