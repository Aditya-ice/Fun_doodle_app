import * as Haptics from 'expo-haptics';
import { Eraser, Redo2, Save, Trash2, Undo2 } from 'lucide-react-native';
import { Alert, Pressable, StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { colors, DRAWING_PALETTE, BRUSH_SIZES, radii, shadows, springs } from '@/constants/theme';
import { useDrawingStore } from '@/stores/drawingStore';
import { useSettingsStore } from '@/stores/settingsStore';
import { getColorName } from '@/utils/colors';

interface ToolbarProps {
  onUndo: () => void;
  onRedo: () => void;
  onClear: () => void;
  onSave?: () => void;
  canUndo: boolean;
  canRedo: boolean;
  canSave?: boolean;
}

function ColorSwatch({ color, selected }: { color: string; selected: boolean }) {
  const scale = useSharedValue(selected ? 1.18 : 1);
  const hapticsEnabled = useSettingsStore((state) => state.hapticsEnabled);
  const setSelectedColor = useDrawingStore((state) => state.setSelectedColor);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePress = () => {
    setSelectedColor(color);
    scale.value = withSpring(1.18, springs.bouncy);
    if (hapticsEnabled) void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${getColorName(color)}${selected ? ' selected' : ''}`}
      onPress={handlePress}
    >
      <Animated.View
        style={[
          styles.swatch,
          { backgroundColor: color },
          selected && styles.swatchSelected,
          selected && shadows.glow(color),
          animatedStyle,
        ]}
      />
    </Pressable>
  );
}

function BrushButton({ size }: { size: number }) {
  const brushSize = useDrawingStore((state) => state.brushSize);
  const selectedColor = useDrawingStore((state) => state.selectedColor);
  const setBrushSize = useDrawingStore((state) => state.setBrushSize);
  const hapticsEnabled = useSettingsStore((state) => state.hapticsEnabled);
  const selected = brushSize === size;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Brush size ${size}`}
      style={[styles.brushButton, selected && styles.brushButtonSelected]}
      onPress={() => {
        setBrushSize(size);
        if (hapticsEnabled) void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      }}
    >
      <View
        style={[
          styles.brushDot,
          {
            width: size + 2,
            height: size + 2,
            borderRadius: (size + 2) / 2,
            backgroundColor: selected ? selectedColor : colors.latte,
          },
        ]}
      />
    </Pressable>
  );
}

function ToolButton({
  icon: Icon,
  label,
  onPress,
  active = false,
  disabled = false,
}: {
  icon: typeof Undo2;
  label: string;
  onPress: () => void;
  active?: boolean;
  disabled?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      disabled={disabled}
      style={[styles.toolButton, disabled && styles.toolButtonDisabled]}
      onPress={onPress}
    >
      <Icon
        size={20}
        color={active ? colors.blushDeep : disabled ? colors.dust : colors.mocha}
        strokeWidth={1.75}
      />
    </Pressable>
  );
}

export function Toolbar({
  onUndo,
  onRedo,
  onClear,
  onSave,
  canUndo,
  canRedo,
  canSave = false,
}: ToolbarProps) {
  const selectedColor = useDrawingStore((state) => state.selectedColor);
  const activeTool = useDrawingStore((state) => state.activeTool);
  const setActiveTool = useDrawingStore((state) => state.setActiveTool);
  const hapticsEnabled = useSettingsStore((state) => state.hapticsEnabled);

  const handleClear = () => {
    Alert.alert('Clear canvas?', 'This removes your strokes from the shared canvas.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Clear',
        style: 'destructive',
        onPress: () => {
          onClear();
          if (hapticsEnabled) {
            void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
          }
        },
      },
    ]);
  };

  return (
    <View style={styles.container}>
      <View style={styles.row}>
        {DRAWING_PALETTE.map((color) => (
          <ColorSwatch key={color} color={color} selected={selectedColor === color && activeTool === 'pen'} />
        ))}
      </View>

      <View style={[styles.row, styles.toolsRow]}>
        <View style={styles.brushGroup}>
          {BRUSH_SIZES.map((size) => (
            <BrushButton key={size} size={size} />
          ))}
        </View>

        <View style={styles.divider} />

        <View style={styles.toolGroup}>
          <ToolButton icon={Undo2} label="Undo" onPress={onUndo} disabled={!canUndo} />
          <ToolButton icon={Redo2} label="Redo" onPress={onRedo} disabled={!canRedo} />
          {onSave ? (
            <ToolButton
              icon={Save}
              label="Save to gallery"
              onPress={onSave}
              disabled={!canSave}
            />
          ) : null}
          <ToolButton
            icon={Eraser}
            label="Eraser"
            active={activeTool === 'eraser'}
            onPress={() => setActiveTool(activeTool === 'eraser' ? 'pen' : 'eraser')}
          />
          <ToolButton icon={Trash2} label="Clear canvas" onPress={handleClear} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 10,
    paddingHorizontal: 16,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'rgba(255, 255, 255, 0.65)',
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: 'rgba(90, 40, 60, 0.06)',
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  toolsRow: {
    paddingVertical: 8,
    paddingHorizontal: 6,
  },
  swatch: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.8)',
    ...shadows.subtle,
  },
  swatchSelected: {
    borderColor: colors.espresso,
    borderWidth: 2.5,
  },
  brushGroup: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  brushButton: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 16,
  },
  brushButtonSelected: {
    backgroundColor: 'rgba(58, 32, 48, 0.08)',
  },
  brushDot: {},
  divider: {
    width: 1,
    height: 24,
    backgroundColor: colors.silk,
    marginHorizontal: 4,
  },
  toolGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  toolButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 20,
  },
  toolButtonDisabled: {
    opacity: 0.4,
  },
});
