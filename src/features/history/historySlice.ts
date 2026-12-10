import { createSlice, nanoid, type PayloadAction } from '@reduxjs/toolkit';

import type { DetectionResult } from '@/lib/ai';

export type HistoryTool = 'detector' | 'humanizer' | 'paraphraser';

export type HistoryItem = {
  id: string;
  tool: HistoryTool;
  input: string;
  output: string;
  /** Detector only: AI percentage for the badge */
  aiScore?: number;
  /** Detector only: full result, so the report can be reopened */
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
      // The id may be passed in advance to open the report right away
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
