import { createSlice, nanoid, type PayloadAction } from '@reduxjs/toolkit';

import type { DetailedScoreValues } from '@/features/detector/detailedScores';
import type { DetectionResult, ImageDetectionResult, ImageInput, PlagiarismResult } from '@/lib/ai';

import { MOCK_HISTORY } from './mockHistory';

export type HistoryTool = 'detector' | 'image' | 'humanizer' | 'paraphraser' | 'plagiarism';

export type HistoryItem = {
  id: string;
  tool: HistoryTool;
  input: string;
  output: string;
  /** Detector only: AI percentage for the badge */
  aiScore?: number;
  /** Detector only: full result, so the report can be reopened */
  detection?: DetectionResult;
  /** Detector only: Detailed Scores, if already computed */
  detailedScores?: DetailedScoreValues;
  /** Image check only: the picked file (a local uri) */
  image?: ImageInput;
  /** Image check only: full result, so the report can be reopened */
  imageDetection?: ImageDetectionResult;
  /** Plagiarism check only: full result, so the report can be reopened */
  plagiarism?: PlagiarismResult;
  createdAt: number;
};

type HistoryState = { items: HistoryItem[] };

// Dev builds start with sample scans so the report screen can be checked right away.
const initialState: HistoryState = { items: __DEV__ ? MOCK_HISTORY : [] };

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
    /** Saves the In-Depth Analysis that arrives after the detection itself. */
    setDetectionAnalysis: (state, action: PayloadAction<{ id: string; analysis: string }>) => {
      const item = state.items.find((i) => i.id === action.payload.id);
      if (item?.detection) item.detection.analysis = action.payload.analysis;
    },
    /** Same for an image check. */
    setImageAnalysis: (state, action: PayloadAction<{ id: string; analysis: string }>) => {
      const item = state.items.find((i) => i.id === action.payload.id);
      if (item?.imageDetection) item.imageDetection.analysis = action.payload.analysis;
    },
    removeHistoryItem: (state, action: PayloadAction<string>) => {
      state.items = state.items.filter((i) => i.id !== action.payload);
    },
    clearHistory: (state) => {
      state.items = [];
    },
  },
});

export const { addHistoryItem, setDetectionAnalysis, setImageAnalysis, removeHistoryItem, clearHistory } =
  historySlice.actions;
export default historySlice.reducer;
