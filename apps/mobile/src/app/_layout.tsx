import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Provider } from 'react-redux';

import { useApplyTheme, useTheme } from '@/hooks/use-theme';
import { useTranslation } from '@/hooks/use-translation';
import { store } from '@/store';

export default function RootLayout() {
  return (
    <Provider store={store}>
      <ThemedRoot />
    </Provider>
  );
}

// Separate component: theme and locale are read from Redux, so the Provider must be above
function ThemedRoot() {
  useApplyTheme();
  const { t } = useTranslation();
  const { scheme, palette } = useTheme();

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
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="report/[id]" options={{ title: t('report.title') }} />
        <Stack.Screen name="history" options={{ title: t('history.title'), headerLargeTitleEnabled: true }} />
        <Stack.Screen name="settings" options={{ title: t('settings.title') }} />
      </Stack>
    </ThemeProvider>
  );
}
