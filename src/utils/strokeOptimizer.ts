import type { Point } from '@/types/drawing';

function perpendicularDistance(point: Point, lineStart: Point, lineEnd: Point): number {
  const dx = lineEnd.x - lineStart.x;
  const dy = lineEnd.y - lineStart.y;

  if (dx === 0 && dy === 0) {
    return Math.hypot(point.x - lineStart.x, point.y - lineStart.y);
  }

  const t =
    ((point.x - lineStart.x) * dx + (point.y - lineStart.y) * dy) / (dx * dx + dy * dy);
  const projection = {
    x: lineStart.x + t * dx,
    y: lineStart.y + t * dy,
  };

  return Math.hypot(point.x - projection.x, point.y - projection.y);
}

function rdp(points: Point[], epsilon: number): Point[] {
  if (points.length <= 2) return points;

  const start = points[0];
  const end = points[points.length - 1];
  let maxDistance = 0;
  let index = 0;

  for (let i = 1; i < points.length - 1; i += 1) {
    const distance = perpendicularDistance(points[i], start, end);
    if (distance > maxDistance) {
      maxDistance = distance;
      index = i;
    }
  }

  if (maxDistance > epsilon) {
    const left = rdp(points.slice(0, index + 1), epsilon);
    const right = rdp(points.slice(index), epsilon);
    return [...left.slice(0, -1), ...right];
  }

  return [start, end];
}

export function simplifyPoints(points: Point[], epsilon: number): Point[] {
  if (points.length <= 2) return points;
  return rdp(points, epsilon);
}

export function capPoints(points: Point[], maxPoints: number): Point[] {
  if (points.length <= maxPoints) return points;

  const result: Point[] = [points[0]];
  const step = (points.length - 1) / (maxPoints - 1);

  for (let i = 1; i < maxPoints - 1; i += 1) {
    result.push(points[Math.round(i * step)]);
  }

  result.push(points[points.length - 1]);
  return result;
}

export function optimizeStrokePoints(
  points: Point[],
  epsilon: number,
  maxPoints: number,
): Point[] {
  return capPoints(simplifyPoints(points, epsilon), maxPoints);
}
