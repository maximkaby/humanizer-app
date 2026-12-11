import { Image } from 'expo-image';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { CapsuleButton } from '@/components/ui/capsule-button';
import { GlassButton } from '@/components/ui/glass-button';
import { ListRow } from '@/components/ui/grouped-list';
import { Icon } from '@/components/ui/icon';
import { IconTile } from '@/components/ui/icon-tile';
import { Colors, Spacing } from '@/constants/theme';
import { useTranslation } from '@/hooks/use-translation';
import type { ImageInput } from '@/lib/ai';
import { formatBytes } from '@/lib/format';

type Props = {
  image: ImageInput | null;
  onPhotos: () => void;
  onFiles: () => void;
  onRemove: () => void;
  /** While a check runs the image can't be changed */
  locked?: boolean;
};

/** Visual tab input: image preview (or an empty block that opens Photos), file row, Photos and Files capsules. */
export function ImagePickerBlock({ image, onPhotos, onFiles, onRemove, locked }: Props) {
  const { t } = useTranslation();

  return (
    <View style={styles.block}>
      {image ? (
        <>
          <View>
            <Image
              source={{ uri: image.uri }}
              style={styles.preview}
              contentFit="cover"
              accessibilityLabel={image.name}
            />
            {!locked && (
              <View style={styles.remove}>
                <GlassButton icon="close" label={t('tools.visual.removeImage')} onPress={onRemove} size={36} />
              </View>
            )}
          </View>
          <View style={styles.fileRow}>
            <ListRow leading={<IconTile icon="visual" color={Colors.accentText} background={Colors.accent} />} last>
              <AppText numberOfLines={1} style={styles.fileName}>
                {image.name}
              </AppText>
              <AppText color={Colors.textSecondary} style={styles.fileMeta}>
                {fileMeta(image)}
              </AppText>
            </ListRow>
          </View>
        </>
      ) : (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('tools.visual.addImage')}
          accessibilityHint={t('tools.visual.formats')}
          onPress={onPhotos}
          disabled={locked}
          style={({ pressed }) => [styles.preview, styles.empty, pressed && styles.pressed]}>
          <View style={styles.emptyIcon}>
            <Icon name="visual" size={28} color={Colors.accent} />
          </View>
          <AppText style={styles.emptyTitle}>{t('tools.visual.addImage')}</AppText>
          <AppText color={Colors.textSecondary} style={styles.fileMeta}>
            {t('tools.visual.formats')}
          </AppText>
        </Pressable>
      )}

      <View style={styles.sources}>
        <CapsuleButton
          variant="surface"
          icon="visual"
          title={t('tools.visual.photos')}
          onPress={onPhotos}
          disabled={locked}
          style={styles.source}
        />
        <CapsuleButton
          variant="surface"
          icon="folder"
          title={t('tools.visual.files')}
          onPress={onFiles}
          disabled={locked}
          style={styles.source}
        />
      </View>
    </View>
  );
}

function fileMeta({ size, width, height }: ImageInput): string {
  return [size != null ? formatBytes(size) : null, width && height ? `${width}×${height}` : null]
    .filter(Boolean)
    .join(' · ');
}

const styles = StyleSheet.create({
  block: { gap: Spacing.md },
  preview: { width: '100%', aspectRatio: 4 / 3, borderRadius: 24, backgroundColor: Colors.track },
  remove: { position: 'absolute', top: Spacing.md, right: Spacing.md },
  fileRow: { backgroundColor: Colors.surface, borderRadius: 20, overflow: 'hidden' },
  fileName: { fontSize: 16, fontWeight: '600' },
  fileMeta: { fontSize: 13 },
  empty: { backgroundColor: Colors.surface, alignItems: 'center', justifyContent: 'center', gap: Spacing.sm },
  pressed: { backgroundColor: Colors.surfaceRaised },
  emptyIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: Colors.accentSoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.xs,
  },
  emptyTitle: { fontSize: 17, fontWeight: '700' },
  sources: { flexDirection: 'row', gap: 10 },
  source: { flex: 1 },
});
