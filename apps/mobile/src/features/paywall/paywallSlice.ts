import { createSlice } from '@reduxjs/toolkit';

import { addHistoryItem } from '@/features/history/historySlice';

type PaywallState = {
  /** The one free request, shared by all tools, has been spent */
  freeCheckUsed: boolean;
  /** Always false until real purchases arrive (HUM-39) */
  subscribed: boolean;
};

const initialState: PaywallState = { freeCheckUsed: false, subscribed: false };

const paywallSlice = createSlice({
  name: 'paywall',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    // Every successful request is saved to history, failed and cancelled ones are not
    builder.addCase(addHistoryItem, (state) => {
      state.freeCheckUsed = true;
    });
  },
});

export default paywallSlice.reducer;
