import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

import type { AppLocale } from '@/lib/i18n';

type SettingsState = {
  /** null — следовать языку устройства */
  locale: AppLocale | null;
};

const initialState: SettingsState = { locale: null };

const settingsSlice = createSlice({
  name: 'settings',
  initialState,
  reducers: {
    setLocale: (state, action: PayloadAction<AppLocale | null>) => {
      state.locale = action.payload;
    },
  },
});

export const { setLocale } = settingsSlice.actions;
export default settingsSlice.reducer;
