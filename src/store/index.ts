import { configureStore } from '@reduxjs/toolkit';

import historyReducer from '@/features/history/historySlice';
import settingsReducer from '@/features/settings/settingsSlice';

export const store = configureStore({
  reducer: {
    settings: settingsReducer,
    history: historyReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
