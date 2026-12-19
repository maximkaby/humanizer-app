import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { Provider } from 'react-redux';
import { PersistGate } from 'redux-persist/integration/react';

import { LaunchOverlay } from '@/features/launch/components/LaunchOverlay';
import { useTheme } from '@/hooks/use-theme';
import { useTranslation } from '@/hooks/use-translation';
import { persistor, store } from '@/store';
import { useAppSelector } from '@/store/hooks';

// Keeps the native splash until the first JS frame; LaunchOverlay hides it
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  return (
    <Provider store={store}>
      <PersistGate persistor={persistor}>
        <ThemedRoot />
      </PersistGate>
      {/* Outside PersistGate: shows while the store loads */}
      <LaunchOverlay />
    </Provider>
  );
}

// Inside PersistGate: screens read the restored history
function ThemedRoot() {
  const { t } = useTranslation();
  const { scheme, palette } = useTheme();
  const onboarded = useAppSelector((state) => state.onboarding.completed);

  const base = scheme === 'dark' ? DarkTheme : DefaultTheme;
  const navigationTheme = {
    ...base,
    colors: {
      ...base.colors,
      primary: palette.accent,
      background: palette.background,
      card: palette.background,
      text: palette.text,
      border: palette.border,
    },
  };

  return (
    <ThemeProvider value={navigationTheme}>
      <StatusBar style="auto" />
      <Stack
        screenOptions={{
          headerBackTitle: t('common.back'),
          headerTintColor: palette.accent,
          headerTitleStyle: { color: palette.text, fontWeight: '700' },
          headerShadowVisible: false,
          headerStyle: { backgroundColor: palette.background },
          contentStyle: { backgroundColor: palette.background },
        }}>
        <Stack.Protected guard={!onboarded}>
          <Stack.Screen name="onboarding" options={{ headerShown: false }} />
        </Stack.Protected>
        <Stack.Protected guard={onboarded}>
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="report/[id]" options={{ title: t('report.title') }} />
          <Stack.Screen name="history" options={{ title: t('history.title'), headerLargeTitleEnabled: true }} />
          <Stack.Screen name="settings" options={{ title: t('settings.title') }} />
          <Stack.Screen name="paywall" options={{ presentation: 'modal', headerShown: false }} />
        </Stack.Protected>
      </Stack>
    </ThemeProvider>
  );
}
