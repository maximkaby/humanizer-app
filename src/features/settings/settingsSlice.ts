import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

import type { AppLocale } from '@/lib/i18n';

/** 'system' — как в настройках iPhone */
export type ThemePreference = 'light' | 'dark' | 'system';

type SettingsState = {
  /** null — следовать языку устройства */
  locale: AppLocale | null;
  /** По умолчанию светлая — основная тема приложения */
  theme: ThemePreference;
};

const initialState: SettingsState = { locale: null, theme: 'light' };

const settingsSlice = createSlice({
  name: 'settings',
  initialState,
  reducers: {
    setLocale: (state, action: PayloadAction<AppLocale | null>) => {
      state.locale = action.payload;
    },
    setTheme: (state, action: PayloadAction<ThemePreference>) => {
      state.theme = action.payload;
    },
  },
});

export const { setLocale, setTheme } = settingsSlice.actions;
export default settingsSlice.reducer;
