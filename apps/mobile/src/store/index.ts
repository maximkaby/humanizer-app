import AsyncStorage from '@react-native-async-storage/async-storage';
import { combineReducers, configureStore } from '@reduxjs/toolkit';
import { FLUSH, PAUSE, PERSIST, PURGE, REGISTER, REHYDRATE, persistReducer, persistStore } from 'redux-persist';

import historyReducer from '@/features/history/historySlice';
import { historyTransform } from '@/features/history/historyTransform';
import onboardingReducer from '@/features/onboarding/onboardingSlice';
import paywallReducer from '@/features/paywall/paywallSlice';

// No timeout: after the default 5 s the initial state would be written over the saved one
const persistConfig = { storage: AsyncStorage, timeout: 0 };

const rootReducer = combineReducers({
  history: persistReducer({ ...persistConfig, key: 'history', transforms: [historyTransform] }, historyReducer),
  onboarding: persistReducer({ ...persistConfig, key: 'onboarding' }, onboardingReducer),
  paywall: persistReducer({ ...persistConfig, key: 'paywall', whitelist: ['freeCheckUsed'] }, paywallReducer),
});

export const store = configureStore({
  reducer: rootReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      // redux-persist actions carry functions
      serializableCheck: { ignoredActions: [FLUSH, PAUSE, PERSIST, PURGE, REGISTER, REHYDRATE] },
    }),
});

export const persistor = persistStore(store);

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
