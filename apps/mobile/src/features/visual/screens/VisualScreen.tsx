import { nanoid } from '@reduxjs/toolkit';
import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { TabScreen } from '@/components/app-header';
import { AppText } from '@/components/ui/app-text';
import { CapsuleButton } from '@/components/ui/capsule-button';
import { Colors, Spacing } from '@/constants/theme';
import { RecentChecks } from '@/features/history/components/RecentChecks';
import { saveHistoryImage } from '@/features/history/historyImages';
import { addHistoryItem } from '@/features/history/historySlice';
import { useAsyncAction } from '@/hooks/use-async-action';
import { useCheckAccess } from '@/hooks/useCheckAccess';
import { useTranslation } from '@/hooks/use-translation';
import { ai, type ImageInput } from '@/lib/ai';
import { useAppDispatch } from '@/store/hooks';

import { ImagePickerBlock } from '../components/ImagePickerBlock';
import { pickFromFiles, pickFromPhotos, type PickResult } from '../pickImage';

/** Visual tab: pick an image, check it for AI, open the report. */
export default function VisualScreen() {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const checkAccess = useCheckAccess();
  const [image, setImage] = useState<ImageInput | null>(null);
  const { run, loading, error, reset } = useAsyncAction(ai.detectImage);

  const pick = async (picker: () => Promise<PickResult>) => {
    let res: PickResult;
    try {
      res = await picker();
    } catch {
      Alert.alert(t('tools.visual.pickFailed'));
      return;
    }
    if (res.status === 'picked') setImage(res.image);
    else if (res.status === 'tooLarge') Alert.alert(t('tools.visual.tooLarge'));
    else if (res.status === 'unsupported') Alert.alert(t('tools.visual.unsupported'));
  };

  const detect = async () => {
    if (!image || !checkAccess()) return;
    const result = await run(image);
    if (!result) return;
    const id = nanoid();
    dispatch(
      addHistoryItem({
        id,
        tool: 'image',
        input: image.name,
        output: t('tools.detector.aiScore', { score: result.aiScore }),
        aiScore: result.aiScore,
        image: saveHistoryImage(id, image),
        imageDetection: result,
      }),
    );
    setImage(null);
    router.push(`/report/${id}`);
  };

  return (
    <TabScreen>
      <ScrollView
        style={styles.screen}
        contentContainerStyle={styles.content}
        contentInsetAdjustmentBehavior="automatic">
        <View style={styles.top}>
          <ImagePickerBlock
            image={image}
            onPhotos={() => pick(pickFromPhotos)}
            onFiles={() => pick(pickFromFiles)}
            onRemove={() => setImage(null)}
            locked={loading}
          />

          <View style={styles.action}>
            <CapsuleButton
              title={t('tools.visual.action')}
              icon="sparkles"
              onPress={detect}
              disabled={!image}
              loading={loading}
            />
            {loading && (
              <Pressable accessibilityRole="button" onPress={reset} hitSlop={10} style={styles.cancel}>
                <AppText color={Colors.accent} style={styles.cancelLabel}>
                  {t('tools.visual.cancel')}
                </AppText>
              </Pressable>
            )}
            {error != null && <AppText color={Colors.red}>{t('common.error')}</AppText>}
          </View>

          <AppText color={Colors.textSecondary} style={styles.note}>
            {t('tools.visual.generators')}
          </AppText>
        </View>

        <RecentChecks tool="image" />
      </ScrollView>
    </TabScreen>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Colors.background },
  content: { paddingTop: Spacing.sm, paddingBottom: Spacing.xxl },
  top: { paddingHorizontal: Spacing.lg, gap: 14 },
  action: { gap: Spacing.sm },
  cancel: { alignSelf: 'center', paddingVertical: Spacing.xs },
  cancelLabel: { fontSize: 15, fontWeight: '600' },
  note: { fontSize: 13, lineHeight: 18, textAlign: 'center', marginHorizontal: Spacing.sm },
});
