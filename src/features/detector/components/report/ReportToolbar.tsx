import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { GlassToolbar, ToolbarButton } from '@/components/ui/glass-toolbar';
import { Colors, Spacing } from '@/constants/theme';
import { useTranslation } from '@/hooks/use-translation';

/** Height of the floating toolbar: the report's scroll content needs this much bottom padding. */
export const REPORT_TOOLBAR_HEIGHT = 60;

type Props = { onShare: () => void; onPdf: () => void; onDelete: () => void };

/** Floating glass toolbar at the bottom of a report: Share, PDF, Delete. */
export function ReportToolbar({ onShare, onPdf, onDelete }: Props) {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.toolbar, { bottom: insets.bottom + Spacing.sm }]} pointerEvents="box-none">
      <GlassToolbar>
        <ToolbarButton icon="upload" label={t('report.share')} onPress={onShare} />
        {/* PDF export needs a native module (expo-print); comes later */}
        <ToolbarButton icon="download" label={t('report.pdf')} onPress={onPdf} />
        <ToolbarButton icon="trash" label={t('report.delete')} onPress={onDelete} tint={Colors.red} showLabel={false} />
      </GlassToolbar>
    </View>
  );
}

const styles = StyleSheet.create({
  toolbar: { position: 'absolute', left: 0, right: 0, alignItems: 'center' },
});
