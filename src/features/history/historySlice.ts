import { createSlice, nanoid, type PayloadAction } from '@reduxjs/toolkit';

import type { DetectionResult } from '@/lib/ai';

export type HistoryTool = 'detector' | 'humanizer' | 'paraphraser';

export type HistoryItem = {
  id: string;
  tool: HistoryTool;
  input: string;
  output: string;
  /** Для детектора — процент ИИ, чтобы показать бейдж */
  aiScore?: number;
  /** Для детектора — полный результат, чтобы снова открыть отчёт */
  detection?: DetectionResult;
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
      // id можно передать заранее, чтобы сразу открыть отчёт по нему
      prepare: (item: Omit<HistoryItem, 'id' | 'createdAt'> & { id?: string }) => ({
        payload: { ...item, id: item.id ?? nanoid(), createdAt: Date.now() },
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
