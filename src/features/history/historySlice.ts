import { createSlice, nanoid, type PayloadAction } from '@reduxjs/toolkit';

import type { ToolId } from '@/features/tools/tools';

export type HistoryItem = {
  id: string;
  tool: ToolId;
  input: string;
  output: string;
  /** Для детектора — процент ИИ, чтобы показать бейдж */
  aiScore?: number;
  createdAt: number;
};

type HistoryState = { items: HistoryItem[] };

const initialState: HistoryState = { items: [] };

const historySlice = createSlice({
  name: 'history',
  initialState,
  reducers: {
    addHistoryItem: {
      reducer: (state, action: PayloadAction<HistoryItem>) => {
        state.items.unshift(action.payload);
      },
      prepare: (item: Omit<HistoryItem, 'id' | 'createdAt'>) => ({
        payload: { ...item, id: nanoid(), createdAt: Date.now() },
      }),
    },
    removeHistoryItem: (state, action: PayloadAction<string>) => {
      state.items = state.items.filter((i) => i.id !== action.payload);
    },
    clearHistory: (state) => {
      state.items = [];
    },
  },
});

export const { addHistoryItem, removeHistoryItem, clearHistory } = historySlice.actions;
export default historySlice.reducer;
