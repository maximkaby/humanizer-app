import { DarkTheme, Stack, ThemeProvider } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Provider } from 'react-redux';

import { Colors } from '@/constants/theme';
import { useTranslation } from '@/hooks/use-translation';
import { store } from '@/store';

const theme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    primary: Colors.accent,
    background: Colors.background,
    card: Colors.background,
    text: Colors.text,
    border: Colors.border,
  },
};

export default function RootLayout() {
  return (
    <Provider store={store}>
      <ThemeProvider value={theme}>
        <StatusBar style="light" />
        <RootStack />
      </ThemeProvider>
    </Provider>
  );
}

// Отдельный компонент, потому что useTranslation читает Redux — он должен быть внутри Provider
function RootStack() {
  const { t } = useTranslation();

  return (
    <Stack
      screenOptions={{
        headerBackTitle: t('common.back'),
        headerTintColor: Colors.accent,
        headerTitleStyle: { color: Colors.text, fontWeight: '700' },
        headerShadowVisible: false,
        headerStyle: { backgroundColor: Colors.background },
        contentStyle: { backgroundColor: Colors.background },
      }}>
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="humanizer" options={{ title: t('tools.humanizer.title') }} />
      <Stack.Screen name="detector" options={{ title: t('tools.detector.title') }} />
      <Stack.Screen name="grammar" options={{ title: t('tools.grammar.title') }} />
      <Stack.Screen name="paraphraser" options={{ title: t('tools.paraphraser.title') }} />
      <Stack.Screen name="email-writer" options={{ title: t('tools.emailWriter.title') }} />
      <Stack.Screen name="settings" options={{ title: t('settings.title') }} />
    </Stack>
  );
}
