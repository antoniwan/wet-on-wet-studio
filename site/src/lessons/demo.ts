import type {ToolPart} from '../data/hold.ts';
import type {Kit, Lesson, Point, Step} from '../data/lessons/common.ts';

/* A demo is a list of plain instructions, painted later by DemoRunner with the same engine the learner uses. */

interface HoldOptions {
  angle?: number;
  part?: ToolPart;
}
/** One stroke through pts, or one tap. */
export interface StrokeOp extends HoldOptions {
  pts: Point[];
  press: number;
  dab?: boolean;
}
export type Op =
  | {coat: true} // a fresh coat of liquid white
  | {kit: Kit} // take up a kit: wash, change tool, load
  | StrokeOp;

/** What a step paints. */
export type DemoScript = (D: Demo) => void;
export interface DemoStep extends Step {
  /** undefined in a step without one */
  demo?: DemoScript;
}
export interface DemoLesson extends Lesson {
  steps: DemoStep[];
}

export class Demo {
  readonly kits: Kit[];
  readonly ops: Op[] = [];
  readonly random: () => number;
  #current = 0;

  constructor(kits: Kit[], seed: number) {
    this.kits = kits;
    let v = seed;
    this.random = () => {
      v = (v * 16807) % 2147483647;
      return v / 2147483647;
    }; // its own stream, so a demo always looks the same
  }
  kit(i: number) {
    this.#current = i;
    this.ops.push({kit: this.kits[i]});
    return this;
  }
  reload() {
    return this.kit(this.#current);
  }
  line(pts: Point[], press = 0.5, options: HoldOptions = {}) {
    this.ops.push({pts, press, ...options});
    return this;
  }
  dab(x: number, y: number, press = 0.6, options: HoldOptions = {}) {
    this.ops.push({pts: [[x, y]], press, dab: true, ...options});
    return this;
  }
  jitter(n: number) {
    return (this.random() - 0.5) * 2 * n;
  }
}

/** Everything a step paints, its coat included. The random numbers go by the step's position. */
export function demoOps(lesson: DemoLesson, index: number): Op[] {
  const step = lesson.steps[index],
    ops: Op[] = step.coat ? [{coat: true}] : [];
  if (!step.demo) return ops;
  const demo = new Demo(step.kits, index * 97 + 11);
  step.demo(demo);
  return ops.concat(demo.ops);
}

/** The strokes and taps that the demo of a step makes with one of its kits, in order. */
export function strokesWith(kit: Kit, lesson: DemoLesson, index: number): StrokeOp[] {
  let held: Kit | null = null;
  return demoOps(lesson, index).filter((op): op is StrokeOp => {
    if ('kit' in op) held = op.kit;
    return 'pts' in op && held === kit;
  });
}

/* Building blocks for demos. D is the Demo being written. */
export const heightAt = (pts: Point[], x: number) => {
  for (let i = 1; i < pts.length; i++)
    if (x <= pts[i][0]) {
      const [a, b] = [pts[i - 1], pts[i]];
      return a[1] + ((b[1] - a[1]) * (x - a[0])) / (b[0] - a[0]);
    }
  return pts[pts.length - 1][1];
};

export function crissCross(D: Demo, x0: number, x1: number, y0: number, y1: number, rows: number, press: number, size = 60) {
  for (let r = 0; r < rows; r++) {
    const y = y0 + ((y1 - y0) * (r + 0.5)) / rows,
      p: Point[] = [];
    const flip = r % 2;
    for (let x = x0; x <= x1; x += size * 0.5) p.push([x, y + (p.length % 2 ? size * 0.5 : -size * 0.5) + D.jitter(8)]);
    D.line(flip ? p.reverse() : p, press);
  }
}
export function sweep(D: Demo, y0: number, y1: number, gap: number, press: number) {
  let f = 0;
  for (let y = y0; y <= y1; y += gap)
    D.line(
      f++ % 2
        ? [
            [1230, y],
            [-30, y + D.jitter(6)],
          ]
        : [
            [-30, y],
            [1230, y + D.jitter(6)],
          ],
      press,
    );
}
export function band(D: Demo, k: number, y: number, amp: number, press: number) {
  // both sides toward the middle, so the centre stays light
  for (const dir of [1, -1]) {
    D.kit(k);
    const p: Point[] = [];
    for (let i = 0, x = dir > 0 ? -40 : 1240; dir > 0 ? x <= 640 : x >= 560; x += dir * 38, i++)
      p.push([x, y + (i % 2 ? amp : -amp) + D.jitter(7)]);
    D.line(p, press);
  }
}
/** Short crisscross strokes at each place, `size` px to each side. A new load, or a wash, after every six. */
export function crosses(D: Demo, kit: number, places: readonly Point[], press: number, size: number) {
  places.forEach(([x, y], i) => {
    if (i % 6 === 0) D.kit(kit);
    D.line(
      [
        [x - size, y - size * 0.7],
        [x + size, y + size * 0.7],
        [x + size, y - size * 0.7],
        [x - size, y + size * 0.7],
      ],
      press,
    );
  });
}
/** A sky in crisscross strokes, from `base` up to the top edge. `pick` gives the kit for a place, the lightest colour first. Kit `clean` blends it. */
export function crossSky(D: Demo, base: number, kits: number, clean: number, pick: (x: number, y: number) => number) {
  const rows = (gap: number) => {
    const places: Point[] = [];
    for (let y = base, r = 0; y > -20; y -= gap * 0.8, r++)
      for (let i = 0; i * gap < 1260; i++) {
        const x = i * gap + (r % 2) * gap * 0.5;
        places.push([(r % 2 ? 1230 - x : x - 30) + D.jitter(8), y + D.jitter(8)]);
      }
    return places;
  };
  const paint = rows(62);
  for (let k = 0; k < kits; k++)
    crosses(
      D,
      k,
      paint.filter(([x, y]) => Math.min(kits - 1, Math.max(0, pick(x, y))) === k),
      0.52,
      36,
    );
  crosses(D, clean, rows(56), 0.4, 46);
  // long, light strokes last. They rise and fall a little, so that they leave no level bands
  for (let y = base - 10, i = 0; y > 0; y -= 34, i++) {
    const p: Point[] = [];
    for (let x = -30; x <= 1230; x += 90) p.push([x, y + 14 * Math.sin(x / 190 + i * 1.7)]);
    D.kit(clean);
    D.line(i % 2 ? p.reverse() : p, 0.3);
  }
}
/** A thin bank of cloud: a flat zigzag with little pressure, thinner at both ends. */
export function wisp(D: Demo, x: number, y: number, half: number, high: number, rise: number, press: number) {
  const p: Point[] = [];
  for (let t = -1, i = 0; t <= 1; t += 26 / half, i++)
    p.push([x + t * half + D.jitter(8), y - t * rise + (i % 2 ? 1 : -1) * high * (1 - t * t) * D.random()]);
  D.line(p, press, {part: 'corner'});
}
/** A line that gets thinner, made of thin strokes side by side: `w0` px wide at the start and `w1` at the end. */
export function taper(D: Demo, pts: readonly Point[], w0: number, w1: number, press = 0.6) {
  const n = Math.max(1, Math.round(Math.max(w0, w1) / 2.4)),
    last = pts.length - 1;
  for (let i = 0; i < n; i++) {
    const t = n > 1 ? i / (n - 1) - 0.5 : 0;
    D.reload();
    D.line(
      pts.map(([x, y], j) => {
        const [a, b] = [pts[Math.max(0, j - 1)], pts[Math.min(last, j + 1)]],
          l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1,
          w = (w0 + ((w1 - w0) * j) / last) * t;
        return [x - ((b[1] - a[1]) / l) * w, y + ((b[0] - a[0]) / l) * w] as Point;
      }),
      press,
    );
  }
}
/** One level row in two halves, each with a full brush. They overlap at a different place in every row. */
export function halves(D: Demo, kit: number, y: number, press: number, options: HoldOptions = {}) {
  const middle = 600 + D.jitter(200);
  for (const [edge, end] of [
    [-30, middle + 40],
    [1230, middle - 40],
  ]) {
    D.kit(kit);
    D.line(
      [
        [edge, y],
        [end, y],
      ],
      press,
      options,
    );
  }
}
export function cloud(D: Demo, cx: number, cy: number, w: number, h: number) {
  const n = 5,
    lob: [x: number, y: number, rw: number, rh: number][] = [];
  for (let i = 0; i < n; i++) {
    const t = ((i + 0.5) / n) * 2 - 1;
    lob.push([cx + t * w * 0.8 + D.jitter(8), cy, w * 0.3, h * (1 - t * t * 0.75) * (0.75 + 0.3 * D.random())]);
  }
  for (const [x, y, rw, rh] of lob) {
    for (let i = 0; i < 15; i++) {
      const a = Math.PI * (0.02 + 0.96 * D.random()),
        q = Math.sqrt(D.random());
      D.dab(x + Math.cos(a) * rw * q, y - Math.sin(a) * rh * q, 0.75, {angle: D.jitter(1.5), part: 'corner'});
    }
    D.reload();
    for (let i = 0; i < 6; i++) {
      const a = Math.PI * (0.1 + (0.8 * i) / 5),
        X = x + Math.cos(a) * rw * 0.9,
        Y = y - Math.sin(a) * rh * 0.92,
        p: Point[] = [];
      for (let b = 0; b < 6; b += 0.8) p.push([X + Math.cos(b) * 7, Y + Math.sin(b) * 5]);
      D.line(p, 0.5, {part: 'corner', angle: D.jitter(1)});
    }
    D.reload();
  }
}
/** Uses the step's first kit for the trunk and its second for the branches. */
export function evergreen(D: Demo, x: number, top: number, bot: number, w: number, o: {gap?: number} = {}) {
  D.kit(0);
  D.line(
    [
      [x, top - 4],
      [x, bot],
    ],
    0.22,
    {angle: Math.PI / 2, part: 'edge'},
  );
  D.kit(1);
  for (let y = top + 4; y < bot; y += o.gap || 8) {
    const f = (y - top) / (bot - top),
      s = (4 + w * f) * (0.82 + 0.32 * D.random());
    if (s < 46)
      for (const q of s < 14 ? [0] : [-1, 0, 1])
        D.dab(x + q * (s - 11), y + Math.abs(q) * s * 0.2, 0.42, {angle: q * 0.4 + D.jitter(0.15), part: 'corner'});
    else
      for (let k = -s + 24; k <= s - 24 + 1; k += Math.max(20, (s - 24) * 0.9))
        D.dab(x + k + D.jitter(6), y + Math.abs(k) * 0.2 + D.jitter(3), 0.3 + 0.3 * D.random(), {angle: (k / s) * 0.4 + D.jitter(0.12)});
    if (D.random() < 0.2) D.reload();
  }
}
export function bush(D: Demo, cx: number, cy: number, w: number, h: number, n: number, press = 0.6) {
  for (let i = 0; i < n; i++) {
    const a = Math.PI * D.random(),
      q = Math.sqrt(D.random());
    D.dab(cx + Math.cos(a) * w * q, cy - Math.sin(a) * h * q, press, {angle: D.jitter(1.2)});
    if (i % 12 === 11) D.reload();
  }
}
