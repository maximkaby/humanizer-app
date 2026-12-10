import { NativeTabs } from 'expo-router/native-tabs';

import { Colors } from '@/constants/theme';
import { useTranslation } from '@/hooks/use-translation';

// System tab bar: Liquid Glass on iOS 26, a regular blurred bar on iOS 16–18.
// The header (title, history, settings) lives inside each tab, see TabScreen.
export default function TabsLayout() {
  const { t } = useTranslation();

  return (
    <NativeTabs tintColor={Colors.accent} minimizeBehavior="onScrollDown">
      <NativeTabs.Trigger name="index">
        <NativeTabs.Trigger.Icon sf={{ default: 'doc.text', selected: 'doc.text.fill' }} />
        <NativeTabs.Trigger.Label>{t('tabs.text')}</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="visual">
        <NativeTabs.Trigger.Icon sf={{ default: 'photo', selected: 'photo.fill' }} />
        <NativeTabs.Trigger.Label>{t('tabs.visual')}</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="audio">
        <NativeTabs.Trigger.Icon sf="music.note" />
        <NativeTabs.Trigger.Label>{t('tabs.audio')}</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="humanize">
        <NativeTabs.Trigger.Icon sf="sparkles" />
        <NativeTabs.Trigger.Label>{t('tabs.humanize')}</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="plagiarism">
        <NativeTabs.Trigger.Icon sf="doc.text.magnifyingglass" />
        <NativeTabs.Trigger.Label>{t('tabs.plagiarism')}</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
