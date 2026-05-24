import { Canvas, Circle, Group, Path, Skia } from '@shopify/react-native-skia';
import { useMemo } from 'react';
import { pointsToPath } from '@/utils/pathSmoothing';
import type { Stroke } from '@/types/drawing';

interface StrokeRendererProps {
  stroke: Stroke;
}

export function StrokeRenderer({ stroke }: StrokeRendererProps) {
  const path = useMemo(() => pointsToPath(stroke.points), [stroke.points]);

  if (stroke.tool === 'eraser') {
    return (
      <Path
        path={path}
        style="stroke"
        strokeWidth={stroke.width}
        strokeCap="round"
        strokeJoin="round"
        blendMode="clear"
      />
    );
  }

  return (
    <Path
      path={path}
      style="stroke"
      color={stroke.color}
      strokeWidth={stroke.width}
      strokeCap="round"
      strokeJoin="round"
    />
  );
}

interface DotGridProps {
  width: number;
  height: number;
}

export function DotGrid({ width, height }: DotGridProps) {
  const dots = useMemo(() => {
    const spacing = 28;
    const result: { x: number; y: number }[] = [];

    for (let x = spacing / 2; x < width; x += spacing) {
      for (let y = spacing / 2; y < height; y += spacing) {
        result.push({ x, y });
      }
    }

    return result;
  }, [width, height]);

  return (
    <Group>
      {dots.map((dot, index) => (
        <Circle key={index} cx={dot.x} cy={dot.y} r={0.6} color="rgba(216, 200, 208, 0.5)" />
      ))}
    </Group>
  );
}

export function createBlankPath() {
  return Skia.Path.Make();
}
