import { useColorScheme } from 'react-native';

import { Palettes, type Palette } from '@/constants/theme';

/** Current system scheme and palette as plain strings, for places where DynamicColorIOS doesn't fit. */
export function useTheme(): { scheme: 'light' | 'dark'; palette: Palette } {
  const scheme = useColorScheme() === 'dark' ? 'dark' : 'light';
  return { scheme, palette: Palettes[scheme] };
}
