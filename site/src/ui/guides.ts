import type {Guide, Point} from '../data/lessons/common.ts';

/* Turns a lesson's guide into lines and dots. An arrow is one long stroke. The other guides show the motion:
   crisscross, an outline to follow, or single taps. */
const ZIGZAG = 38, // px that a crisscross stroke goes up and down
  TAPS_APART = 34,
  ROWS_APART = 26;

export interface Trace {
  line?: Point[];
  dots?: Point[];
  /** drawn without dashes */
  solid?: boolean;
  /** drawn without an arrowhead */
  plain?: boolean;
}

/** Points at equal distances along a line. */
function along(points: Point[], gap: number): Point[] {
  const out = [points[0]];
  let left = gap;
  for (let i = 1; i < points.length; i++) {
    const [[x0, y0], [x1, y1]] = [points[i - 1], points[i]],
      length = Math.hypot(x1 - x0, y1 - y0);
    let at = left;
    for (; at <= length; at += gap) out.push([x0 + ((x1 - x0) * at) / length, y0 + ((y1 - y0) * at) / length]);
    left = at - length;
  }
  return out;
}

/** Points on a line that runs from left to right, at equal distances across the canvas. */
function acrossOf(points: Point[]): Point[] {
  const out: Point[] = [];
  for (let i = 1, x = points[0][0]; i < points.length; i++) {
    const [[x0, y0], [x1, y1]] = [points[i - 1], points[i]];
    for (; x <= x1; x += TAPS_APART) out.push([x, y0 + ((y1 - y0) * (x - x0)) / (x1 - x0)]);
  }
  return out;
}

export function trace(guide: Guide): Trace {
  if (Array.isArray(guide)) return {line: guide};
  switch (guide.motion) {
    case 'zigzag':
      return {line: along(guide.along, ZIGZAG * 1.4).map(([x, y], i) => [x, y + (i % 2 ? ZIGZAG : -ZIGZAG)])};
    case 'outline':
      return {solid: true, plain: true, line: guide.along};
    case 'fill': {
      const {top, bottom} = guide,
        dots: Point[] = [];
      for (const [x, y] of acrossOf(top)) for (let row = bottom; row >= y; row -= ROWS_APART) dots.push([x, row]);
      return {dots};
    }
    case 'tree': {
      const {
          top: [x, y],
          bottom,
          width,
        } = guide,
        dots: Point[] = [[x, y]];
      for (let row = y + ROWS_APART; row <= bottom; row += ROWS_APART) {
        const half = ((width / 2) * (row - y)) / (bottom - y),
          n = Math.max(1, Math.round(half / TAPS_APART));
        for (let i = -n; i <= n; i++) dots.push([x + (half * i) / n, row + Math.abs(i / n) * 10]);
      }
      return {dots};
    }
  }
}
