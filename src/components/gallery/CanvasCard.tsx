import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, radii, shadows, typography } from '@/constants/theme';
import type { GalleryItem } from '@/types/canvas';

interface CanvasCardProps {
  item: GalleryItem;
  onPress?: () => void;
}

function getImageSource(item: GalleryItem) {
  if (item.snapshotUrl) {
    return { uri: item.snapshotUrl };
  }
  if (item.snapshotBase64) {
    return { uri: `data:image/png;base64,${item.snapshotBase64}` };
  }
  return null;
}

export function CanvasCard({ item, onPress }: CanvasCardProps) {
  const source = getImageSource(item);

  return (
    <Pressable style={styles.card} onPress={onPress} accessibilityRole="button">
      <View style={styles.thumbnail}>
        {source ? (
          <Image source={source} style={styles.image} contentFit="contain" />
        ) : (
          <View style={styles.doodlePreview} />
        )}
      </View>
      <LinearGradient colors={['transparent', 'rgba(58, 32, 48, 0.55)']} style={styles.overlay}>
        <Text style={styles.title}>{item.title}</Text>
        <Text style={styles.meta}>
          {item.date} · {item.author}
        </Text>
      </LinearGradient>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    aspectRatio: 1,
    borderRadius: radii.lg,
    overflow: 'hidden',
    backgroundColor: colors.canvasPaper,
    ...shadows.subtle,
  },
  thumbnail: {
    flex: 1,
    padding: 12,
  },
  image: {
    flex: 1,
    borderRadius: radii.sm,
    backgroundColor: colors.canvasPaper,
  },
  doodlePreview: {
    flex: 1,
    borderRadius: radii.sm,
    backgroundColor: colors.creamDeep,
  },
  overlay: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: 12,
    paddingTop: 20,
    paddingBottom: 10,
  },
  title: {
    ...typography.bodySmall,
    fontFamily: 'DMSans_500Medium',
    color: colors.white,
  },
  meta: {
    ...typography.caption,
    color: 'rgba(255, 255, 255, 0.78)',
    marginTop: 2,
  },
});
