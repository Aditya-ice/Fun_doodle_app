import { StyleSheet, View } from 'react-native';
import { spacing } from '@/constants/theme';
import { CanvasCard } from '@/components/gallery/CanvasCard';
import type { GalleryItem } from '@/types/canvas';

interface CanvasGridProps {
  items: GalleryItem[];
  onSelect?: (item: GalleryItem) => void;
}

export function CanvasGrid({ items, onSelect }: CanvasGridProps) {
  const rows: GalleryItem[][] = [];
  for (let i = 0; i < items.length; i += 2) {
    rows.push(items.slice(i, i + 2));
  }

  return (
    <View style={styles.grid}>
      {rows.map((row, rowIndex) => (
        <View key={rowIndex} style={styles.row}>
          {row.map((item) => (
            <CanvasCard
              key={item.id}
              item={item}
              onPress={onSelect ? () => onSelect(item) : undefined}
            />
          ))}
          {row.length === 1 ? <View style={styles.spacer} /> : null}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: {
    gap: spacing.md,
  },
  row: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  spacer: {
    flex: 1,
  },
});
