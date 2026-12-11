import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

import type { AppLocale } from '@/lib/i18n';

/** 'system' follows the iPhone setting */
export type ThemePreference = 'light' | 'dark' | 'system';

type SettingsState = {
  /** null follows the device language */
  locale: AppLocale | null;
  /** Light by default: the app's primary theme */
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
