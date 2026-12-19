import { createSlice } from '@reduxjs/toolkit';

type OnboardingState = {
  /** The steps were shown once; saved on the phone, so they never open again */
  completed: boolean;
};

const initialState: OnboardingState = { completed: false };

const onboardingSlice = createSlice({
  name: 'onboarding',
  initialState,
  reducers: {
    completeOnboarding: (state) => {
      state.completed = true;
    },
  },
});

export const { completeOnboarding } = onboardingSlice.actions;
export default onboardingSlice.reducer;
