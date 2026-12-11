import { useEffect } from 'react';
import { Appearance, useColorScheme } from 'react-native';

import { Palettes, type Palette } from '@/constants/theme';
import { useAppSelector } from '@/store/hooks';

/**
 * Applies the theme chosen in settings to the whole app.
 * Appearance.setColorScheme switches DynamicColorIOS colors, the status bar and system UI.
 * Call once in the root layout.
 */
export function useApplyTheme() {
  const preference = useAppSelector((s) => s.settings.theme);
  useEffect(() => {
    Appearance.setColorScheme(preference === 'system' ? 'unspecified' : preference);
  }, [preference]);
}

/** Current scheme and palette as plain strings, for places where DynamicColorIOS doesn't fit. */
export function useTheme(): { scheme: 'light' | 'dark'; palette: Palette } {
  const scheme = useColorScheme() === 'dark' ? 'dark' : 'light';
  return { scheme, palette: Palettes[scheme] };
}
