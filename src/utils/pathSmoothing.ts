import { Skia } from '@shopify/react-native-skia';
import type { Point } from '@/types/drawing';

export function pointsToPath(points: Point[]) {
  const path = Skia.Path.Make();
  if (points.length === 0) return path;

  path.moveTo(points[0].x, points[0].y);
  for (let i = 1; i < points.length; i += 1) {
    path.lineTo(points[i].x, points[i].y);
  }
  return path;
}

export function smoothPoints(points: Point[]): Point[] {
  if (points.length < 3) return points;

  const smoothed: Point[] = [points[0]];
  for (let i = 1; i < points.length - 1; i += 1) {
    smoothed.push({
      x: (points[i - 1].x + points[i].x + points[i + 1].x) / 3,
      y: (points[i - 1].y + points[i].y + points[i + 1].y) / 3,
    });
  }
  smoothed.push(points[points.length - 1]);
  return smoothed;
}
