import * as Haptics from 'expo-haptics';
import { useRef, useCallback, useEffect } from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { DrawingCanvas, type DrawingCanvasHandle } from '@/components/canvas/DrawingCanvas';
import { Toolbar } from '@/components/canvas/Toolbar';
import { GradientBackground } from '@/components/shared/GradientBackground';
import { StatusPill } from '@/components/shared/StatusPill';
import { colors, spacing, typography } from '@/constants/theme';
import { useCanvasGallery } from '@/hooks/useCanvasGallery';
import { useCanvasHistory } from '@/hooks/useCanvasHistory';
import { useDrawing } from '@/hooks/useDrawing';
import { usePartnerPresence } from '@/hooks/usePartnerPresence';
import { useRealtimeSync } from '@/hooks/useRealtimeSync';
import { useAuthStore } from '@/stores/authStore';
import { useGallerySnapshotStore } from '@/stores/gallerySnapshotStore';
import { useSettingsStore } from '@/stores/settingsStore';

export default function CanvasScreen() {
  const canvasRef = useRef<DrawingCanvasHandle>(null);
  const user = useAuthStore((state) => state.user);
  const partnerName = useSettingsStore((state) => state.partnerName);
  const hapticsEnabled = useSettingsStore((state) => state.hapticsEnabled);
  const coupleId = user?.coupleId ?? null;
  const userId = user?.uid ?? null;
  const partnerId = user?.partnerId ?? null;

  const {
    strokes,
    currentStroke,
    startStroke,
    extendStroke,
    endStroke,
    undo,
    redo,
    clear,
  } = useDrawing(coupleId);

  const { canUndo, canRedo } = useCanvasHistory();
  useRealtimeSync(coupleId, userId);

  const { partnerCursor, presence, publishCursor } = usePartnerPresence(
    coupleId,
    userId,
    partnerId,
  );

  const { saveCurrentCanvas } = useCanvasGallery(coupleId, userId, partnerName);
  const setCaptureSnapshot = useGallerySnapshotStore((state) => state.setCaptureSnapshot);

  useEffect(() => {
    setCaptureSnapshot(() => canvasRef.current?.captureSnapshot() ?? null);
    return () => setCaptureSnapshot(null);
  }, [setCaptureSnapshot, strokes, currentStroke]);

  const handleSave = useCallback(() => {
    if (strokes.length === 0) return;

    void (async () => {
      try {
        const snapshotBase64 = canvasRef.current?.captureSnapshot() ?? null;
        await saveCurrentCanvas(strokes, snapshotBase64);
        if (hapticsEnabled) {
          await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        }
        Alert.alert('Saved', 'Your drawing was added to the gallery.');
      } catch (err) {
        Alert.alert(
          'Unable to save',
          err instanceof Error ? err.message : 'Please try again.',
        );
      }
    })();
  }, [hapticsEnabled, saveCurrentCanvas, strokes]);

  return (
    <GradientBackground>
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <View style={styles.header}>
            <Text style={styles.title}>Our canvas</Text>
            <Text style={styles.subtitle}>Draw together, no matter the distance</Text>
            <View style={styles.statusWrap}>
              <StatusPill presence={presence} partnerName={partnerName} />
            </View>
          </View>

          <DrawingCanvas
            ref={canvasRef}
            strokes={strokes}
            currentStroke={currentStroke}
            onStrokeStart={startStroke}
            onStrokeMove={extendStroke}
            onStrokeEnd={endStroke}
            onCursorMove={(point, isDrawing) =>
              publishCursor({ x: point.x, y: point.y, isDrawing })
            }
            partnerCursor={partnerCursor}
            partnerName={partnerName}
            emptyMessage={`Start drawing — ${partnerName} will see every stroke`}
          />

          <Toolbar
            onUndo={undo}
            onRedo={redo}
            onClear={clear}
            onSave={handleSave}
            canUndo={canUndo}
            canRedo={canRedo}
            canSave={strokes.length > 0}
          />
        </ScrollView>
      </SafeAreaView>
    </GradientBackground>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  content: {
    paddingHorizontal: 20,
    paddingBottom: spacing.lg,
    gap: spacing.lg,
  },
  header: {
    alignItems: 'center',
    gap: 2,
  },
  title: {
    ...typography.displaySmall,
    color: colors.espresso,
  },
  subtitle: {
    ...typography.bodySmall,
    color: colors.latte,
  },
  statusWrap: {
    marginTop: 14,
  },
});
