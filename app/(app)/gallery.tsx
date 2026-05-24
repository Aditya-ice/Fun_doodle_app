import { router } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { Plus } from 'lucide-react-native';
import { useCallback } from 'react';
import { ActivityIndicator, Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CanvasGrid } from '@/components/gallery/CanvasGrid';
import { GradientBackground } from '@/components/shared/GradientBackground';
import { colors, radii, shadows, spacing, typography } from '@/constants/theme';
import { useCanvasGallery } from '@/hooks/useCanvasGallery';
import { useAuthStore } from '@/stores/authStore';
import { useDrawingStore } from '@/stores/drawingStore';
import { useGallerySnapshotStore } from '@/stores/gallerySnapshotStore';
import { useSettingsStore } from '@/stores/settingsStore';
import { archiveAndStartNewCanvas } from '@/utils/canvasLifecycle';

export default function GalleryScreen() {
  const user = useAuthStore((state) => state.user);
  const partnerName = useSettingsStore((state) => state.partnerName);
  const hapticsEnabled = useSettingsStore((state) => state.hapticsEnabled);
  const coupleId = user?.coupleId ?? null;
  const userId = user?.uid ?? null;
  const strokes = useDrawingStore((state) => state.strokes);
  const clearCanvas = useDrawingStore((state) => state.clearCanvas);
  const captureSnapshot = useGallerySnapshotStore((state) => state.captureSnapshot);
  const {
    items,
    totalCount,
    isLoading,
    activeFilter,
    setActiveFilter,
    filterLabels,
    getFilterLabel,
    saveCurrentCanvas,
  } = useCanvasGallery(coupleId, userId, partnerName);

  const handleNewCanvas = useCallback(() => {
    const hasStrokes = strokes.length > 0;
    const message = hasStrokes
      ? 'Your current drawing will be saved to the gallery, then cleared for a fresh canvas.'
      : 'Start with a blank canvas?';

    Alert.alert('Start a new canvas?', message, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'New canvas',
        onPress: () => {
          void (async () => {
            await archiveAndStartNewCanvas({
              coupleId,
              strokes,
              captureSnapshot: () => captureSnapshot?.() ?? null,
              saveCurrentCanvas,
              clearCanvas,
            });

            if (hapticsEnabled) {
              await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            }
            router.push('/(app)/canvas');
          })();
        },
      },
    ]);
  }, [captureSnapshot, clearCanvas, coupleId, hapticsEnabled, saveCurrentCanvas, strokes]);

  return (
    <GradientBackground>
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <ScrollView contentContainerStyle={styles.content}>
          <View style={styles.headerRow}>
            <Text style={styles.title}>Our drawings</Text>
            <Text style={styles.count}>{totalCount} pieces</Text>
          </View>

          <View style={styles.filters}>
            {filterLabels.map((filter) => {
              const active = filter === activeFilter;
              return (
                <Pressable
                  key={filter}
                  style={[styles.chip, active && styles.chipActive]}
                  onPress={() => setActiveFilter(filter)}
                >
                  <Text style={[styles.chipText, active && styles.chipTextActive]}>
                    {getFilterLabel(filter)}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          {isLoading ? (
            <ActivityIndicator color={colors.blushDeep} style={styles.loader} />
          ) : items.length === 0 ? (
            <View style={styles.emptyState}>
              <Text style={styles.emptyTitle}>Your gallery is empty</Text>
              <Text style={styles.emptyCopy}>Start drawing together, then save from the canvas.</Text>
            </View>
          ) : (
            <CanvasGrid
              items={items}
              onSelect={(item) => router.push(`/(app)/gallery/${item.id}`)}
            />
          )}
        </ScrollView>

        <Pressable
          style={styles.fab}
          accessibilityRole="button"
          accessibilityLabel="New canvas"
          onPress={handleNewCanvas}
        >
          <Plus size={24} color={colors.white} strokeWidth={1.75} />
        </Pressable>
      </SafeAreaView>
    </GradientBackground>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  content: {
    paddingHorizontal: 20,
    paddingBottom: 120,
    gap: spacing.lg,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
  },
  title: {
    ...typography.displaySmall,
    color: colors.espresso,
  },
  count: {
    ...typography.bodySmall,
    color: colors.latte,
  },
  filters: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  chip: {
    borderRadius: radii.full,
    borderWidth: 1,
    borderColor: colors.silk,
    backgroundColor: 'rgba(255, 255, 255, 0.6)',
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  chipActive: {
    backgroundColor: colors.espresso,
    borderColor: colors.espresso,
  },
  chipText: {
    ...typography.bodySmall,
    color: colors.mocha,
  },
  chipTextActive: {
    color: colors.white,
  },
  loader: {
    marginTop: spacing.xxl,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: spacing.xxxl,
    gap: spacing.sm,
  },
  emptyTitle: {
    ...typography.titleMedium,
    color: colors.espresso,
  },
  emptyCopy: {
    ...typography.body,
    color: colors.latte,
    textAlign: 'center',
  },
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 104,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.blushDeep,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadows.glow(colors.blushDeep),
  },
});
