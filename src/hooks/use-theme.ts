import { useEffect } from 'react';
import { Appearance, useColorScheme } from 'react-native';

import { Palettes, type Palette } from '@/constants/theme';
import { useAppSelector } from '@/store/hooks';

/**
 * Применяет выбранную в настройках тему ко всему приложению.
 * Appearance.setColorScheme переключает DynamicColorIOS-цвета, статус-бар и системные элементы.
 * Вызывать один раз в корневом layout.
 */
export function useApplyTheme() {
  const preference = useAppSelector((s) => s.settings.theme);
  useEffect(() => {
    Appearance.setColorScheme(preference === 'system' ? 'unspecified' : preference);
  }, [preference]);
}

/** Текущая схема и палитра обычными строками — для мест, где DynamicColorIOS не подходит. */
export function useTheme(): { scheme: 'light' | 'dark'; palette: Palette } {
  const scheme = useColorScheme() === 'dark' ? 'dark' : 'light';
  return { scheme, palette: Palettes[scheme] };
}
