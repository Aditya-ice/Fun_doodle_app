import { Canvas, Group, useCanvasRef } from '@shopify/react-native-skia';
import { PenTool } from 'lucide-react-native';
import { forwardRef, useCallback, useImperativeHandle, useState } from 'react';
import { LayoutChangeEvent, StyleSheet, Text, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import { runOnJS } from 'react-native-reanimated';
import { PartnerCursor } from '@/components/canvas/PartnerCursor';
import { DotGrid, StrokeRenderer } from '@/components/canvas/StrokeRenderer';
import { colors, radii, shadows, spacing, typography } from '@/constants/theme';
import type { CursorState, Point, Stroke } from '@/types/drawing';

export interface DrawingCanvasHandle {
  captureSnapshot: () => string | null;
}

interface DrawingCanvasProps {
  strokes: Stroke[];
  currentStroke: Stroke | null;
  onStrokeStart: (point: Point) => void;
  onStrokeMove: (point: Point) => void;
  onStrokeEnd: () => void;
  onCursorMove?: (point: Point, isDrawing: boolean) => void;
  partnerCursor?: CursorState | null;
  partnerName?: string;
  emptyMessage?: string;
}

export const DrawingCanvas = forwardRef<DrawingCanvasHandle, DrawingCanvasProps>(
  function DrawingCanvas(
    {
      strokes,
      currentStroke,
      onStrokeStart,
      onStrokeMove,
      onStrokeEnd,
      onCursorMove,
      partnerCursor,
      partnerName = 'Partner',
      emptyMessage = 'Start drawing — your partner will see every stroke',
    },
    ref,
  ) {
    const canvasRef = useCanvasRef();
    const [size, setSize] = useState({ width: 0, height: 0 });

    useImperativeHandle(ref, () => ({
      captureSnapshot: () => {
        const image = canvasRef.current?.makeImageSnapshot();
        if (!image) return null;
        return image.encodeToBase64();
      },
    }));

    const handleLayout = useCallback((event: LayoutChangeEvent) => {
      const { width, height } = event.nativeEvent.layout;
      setSize({ width, height });
    }, []);

    const toPoint = useCallback(
      (x: number, y: number): Point => ({
        x: Math.max(0, Math.min(x, size.width)),
        y: Math.max(0, Math.min(y, size.height)),
      }),
      [size.height, size.width],
    );

    const panGesture = Gesture.Pan()
      .onBegin((event) => {
        const point = toPoint(event.x, event.y);
        runOnJS(onStrokeStart)(point);
        if (onCursorMove) runOnJS(onCursorMove)(point, true);
      })
      .onUpdate((event) => {
        const point = toPoint(event.x, event.y);
        runOnJS(onStrokeMove)(point);
        if (onCursorMove) runOnJS(onCursorMove)(point, true);
      })
      .onFinalize(() => {
        runOnJS(onStrokeEnd)();
        if (onCursorMove && partnerCursor) {
          runOnJS(onCursorMove)({ x: partnerCursor.x, y: partnerCursor.y }, false);
        }
      });

    const isEmpty = strokes.length === 0 && !currentStroke;

    return (
      <View style={styles.wrapper} onLayout={handleLayout}>
        <GestureDetector gesture={panGesture}>
          <View
            style={styles.canvasContainer}
            accessibilityLabel="Drawing canvas. Drag to draw"
            accessibilityRole="image"
          >
            {size.width > 0 && size.height > 0 ? (
              <Canvas ref={canvasRef} style={StyleSheet.absoluteFill}>
                <Group layer>
                  <DotGrid width={size.width} height={size.height} />
                  {strokes.map((stroke) => (
                    <StrokeRenderer key={stroke.id} stroke={stroke} />
                  ))}
                  {currentStroke ? <StrokeRenderer stroke={currentStroke} /> : null}
                </Group>
              </Canvas>
            ) : null}

            {isEmpty ? (
              <View style={styles.emptyState} pointerEvents="none">
                <PenTool size={28} color={colors.dust} strokeWidth={1.75} />
                <Text style={styles.emptyText}>{emptyMessage}</Text>
              </View>
            ) : null}

            {partnerCursor ? (
              <PartnerCursor cursor={partnerCursor} partnerName={partnerName} />
            ) : null}
          </View>
        </GestureDetector>
      </View>
    );
  },
);

const styles = StyleSheet.create({
  wrapper: {
    width: '100%',
    maxWidth: 540,
    alignSelf: 'center',
    aspectRatio: 1 / 0.92,
  },
  canvasContainer: {
    flex: 1,
    backgroundColor: colors.canvasPaper,
    borderRadius: radii.xl,
    overflow: 'hidden',
    ...shadows.card,
  },
  emptyState: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.xl,
  },
  emptyText: {
    ...typography.bodySmall,
    color: colors.latte,
    textAlign: 'center',
  },
});
