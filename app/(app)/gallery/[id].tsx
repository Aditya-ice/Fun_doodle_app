import { Image } from 'expo-image';
import { useLocalSearchParams, router } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { GradientBackground } from '@/components/shared/GradientBackground';
import { Header } from '@/components/shared/Header';
import { TextField } from '@/components/shared/TextField';
import { Button } from '@/components/shared/Button';
import { colors, radii, shadows, spacing, typography } from '@/constants/theme';
import { useCanvasGallery } from '@/hooks/useCanvasGallery';
import { useAuthStore } from '@/stores/authStore';
import { useSettingsStore } from '@/stores/settingsStore';
import type { GalleryItem } from '@/types/canvas';

function getImageSource(item: GalleryItem | null) {
  if (!item) return null;
  if (item.snapshotUrl) return { uri: item.snapshotUrl };
  if (item.snapshotBase64) return { uri: `data:image/png;base64,${item.snapshotBase64}` };
  return null;
}

export default function GalleryDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const user = useAuthStore((state) => state.user);
  const partnerName = useSettingsStore((state) => state.partnerName);
  const coupleId = user?.coupleId ?? null;
  const userId = user?.uid ?? null;

  const { allItems, isLoading, renameCanvas } = useCanvasGallery(coupleId, userId, partnerName);
  const item = allItems.find((entry) => entry.id === id) ?? null;
  const [title, setTitle] = useState(item?.title ?? '');
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    setTitle(item?.title ?? '');
  }, [item?.title]);

  const handleSaveTitle = async () => {
    if (!item || !title.trim()) return;

    setIsSaving(true);
    try {
      await renameCanvas(item.id, title.trim());
    } finally {
      setIsSaving(false);
    }
  };

  const source = getImageSource(item);

  return (
    <GradientBackground>
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <View style={styles.container}>
          <Header title="Saved drawing" subtitle={item?.date} onBack={() => router.back()} />

          {isLoading && !item ? (
            <ActivityIndicator color={colors.blushDeep} style={styles.loader} />
          ) : (
            <>
              <View style={styles.preview}>
                {source ? (
                  <Image source={source} style={styles.image} contentFit="contain" />
                ) : (
                  <Text style={styles.placeholder}>No snapshot available</Text>
                )}
              </View>

              <View style={styles.metaCard}>
                <Text style={styles.sectionLabel}>Title</Text>
                <TextField value={title} onChangeText={setTitle} placeholder="Name this drawing" />
                <Text style={styles.metaLine}>
                  {item?.strokeCount ?? 0} strokes · {item?.author ?? 'Unknown'}
                </Text>
                <Button
                  title="Save title"
                  loading={isSaving}
                  disabled={!title.trim() || title.trim() === item?.title}
                  onPress={handleSaveTitle}
                />
              </View>
            </>
          )}
        </View>
      </SafeAreaView>
    </GradientBackground>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  container: {
    flex: 1,
    paddingHorizontal: 20,
    gap: spacing.lg,
  },
  loader: {
    marginTop: spacing.xxxl,
  },
  preview: {
    flex: 1,
    borderRadius: radii.xl,
    backgroundColor: colors.canvasPaper,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.lg,
    ...shadows.card,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  placeholder: {
    ...typography.body,
    color: colors.latte,
  },
  metaCard: {
    gap: spacing.md,
    backgroundColor: 'rgba(255, 255, 255, 0.65)',
    borderRadius: radii.xl,
    padding: spacing.lg,
    marginBottom: spacing.lg,
    ...shadows.subtle,
  },
  sectionLabel: {
    ...typography.label,
    color: colors.mocha,
  },
  metaLine: {
    ...typography.bodySmall,
    color: colors.latte,
  },
});
