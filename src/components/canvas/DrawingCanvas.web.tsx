import { PenTool } from 'lucide-react-native';
import { forwardRef, useCallback, useImperativeHandle, useState } from 'react';
import {
  GestureResponderEvent,
  LayoutChangeEvent,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { PartnerCursor } from '@/components/canvas/PartnerCursor';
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

function pointsToSvgPath(points: Point[]): string {
  if (points.length === 0) return '';
  return points
    .map((point, index) => `${index === 0 ? 'M' : 'L'} ${point.x} ${point.y}`)
    .join(' ');
}

function WebStroke({ stroke }: { stroke: Stroke }) {
  const path = pointsToSvgPath(stroke.points);
  const strokeColor = stroke.tool === 'eraser' ? colors.canvasPaper : stroke.color;

  return (
    <Path
      d={path}
      stroke={strokeColor}
      strokeWidth={stroke.width}
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
    />
  );
}

function DotGrid({ width, height }: { width: number; height: number }) {
  const dots: Point[] = [];
  const gridSpacing = 28;

  for (let x = gridSpacing / 2; x < width; x += gridSpacing) {
    for (let y = gridSpacing / 2; y < height; y += gridSpacing) {
      dots.push({ x, y });
    }
  }

  return (
    <>
      {dots.map((dot, index) => (
        <Circle key={index} cx={dot.x} cy={dot.y} r={0.6} fill="rgba(216, 200, 208, 0.5)" />
      ))}
    </>
  );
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
      emptyMessage = 'Start drawing - your partner will see every stroke',
    },
    ref,
  ) {
    const [size, setSize] = useState({ width: 0, height: 0 });
    const [isDrawing, setIsDrawing] = useState(false);

    useImperativeHandle(ref, () => ({
      captureSnapshot: () => null,
    }));

    const handleLayout = useCallback((event: LayoutChangeEvent) => {
      const { width, height } = event.nativeEvent.layout;
      setSize({ width, height });
    }, []);

    const toPoint = useCallback(
      (event: GestureResponderEvent): Point => ({
        x: Math.max(0, Math.min(event.nativeEvent.locationX, size.width)),
        y: Math.max(0, Math.min(event.nativeEvent.locationY, size.height)),
      }),
      [size.height, size.width],
    );

    const startStroke = useCallback(
      (event: GestureResponderEvent) => {
        const point = toPoint(event);
        setIsDrawing(true);
        onStrokeStart(point);
        onCursorMove?.(point, true);
      },
      [onCursorMove, onStrokeStart, toPoint],
    );

    const moveStroke = useCallback(
      (event: GestureResponderEvent) => {
        if (!isDrawing) return;
        const point = toPoint(event);
        onStrokeMove(point);
        onCursorMove?.(point, true);
      },
      [isDrawing, onCursorMove, onStrokeMove, toPoint],
    );

    const finishStroke = useCallback(() => {
      if (!isDrawing) return;
      setIsDrawing(false);
      onStrokeEnd();
    }, [isDrawing, onStrokeEnd]);

    const isEmpty = strokes.length === 0 && !currentStroke;

    return (
      <View style={styles.wrapper} onLayout={handleLayout}>
        <View
          style={styles.canvasContainer}
          accessibilityLabel="Drawing canvas. Drag to draw"
          accessibilityRole="image"
          onStartShouldSetResponder={() => true}
          onMoveShouldSetResponder={() => true}
          onResponderGrant={startStroke}
          onResponderMove={moveStroke}
          onResponderRelease={finishStroke}
          onResponderTerminate={finishStroke}
        >
          {size.width > 0 && size.height > 0 ? (
            <Svg width={size.width} height={size.height} style={StyleSheet.absoluteFill}>
              <DotGrid width={size.width} height={size.height} />
              {strokes.map((stroke) => (
                <WebStroke key={stroke.id} stroke={stroke} />
              ))}
              {currentStroke ? <WebStroke stroke={currentStroke} /> : null}
            </Svg>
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
