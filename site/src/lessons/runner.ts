import type {ToolPart} from '../data/hold.ts';
import type {Kit} from '../data/lessons/common.ts';
import type {ToolId} from '../data/tools.ts';
import {Brush, Stroke, type Surface} from '../engine/index.ts';
import type {Op, StrokeOp} from './demo.ts';

const HOP = 160; // longest single move, px
const DAB_COST = 45,
  STROKE_COST = 12; // what a tap or lifting the brush uses of the budget, in px

/** How much painting a list of instructions is, in the px that `advance` counts. */
export const lengthOf = (ops: Op[]) =>
  ops.reduce((sum, op) => {
    if (!('pts' in op)) return sum;
    const {pts, dab} = op;
    if (dab) return sum + DAB_COST;
    return pts.reduce((s, p, i) => (i ? s + Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]) : s), sum + STROKE_COST);
  }, 0);

/** Where the demo's brush is. */
export interface BrushPlace {
  x: number;
  y: number;
  angle: number;
  tool: ToolId;
  part: ToolPart;
  press: number;
}
interface RunnerOptions {
  /** lays the fresh coat */
  onCoat: () => void;
  /** told each time a kit is taken up */
  onKit?: (kit: Kit) => void;
  /** brushes to go on using, by tool */
  brushes?: Partial<Record<ToolId, Brush>>;
}

/* Paints a demo's instructions a little at a time, so that the page can show it happening. */
export class DemoRunner {
  brush: Brush | null = null;
  at: BrushPlace | null = null;
  #surface: Surface;
  #ops: Op[];
  #options: RunnerOptions;
  #brushes: Partial<Record<ToolId, Brush>>;
  #index = 0;
  #stroke: Stroke | null = null;
  #segment = 1; // of the stroke in progress, and how far along it, px
  #along = 0;

  constructor(surface: Surface, ops: Op[], options: RunnerOptions) {
    this.#surface = surface;
    this.#ops = ops;
    this.#options = options;
    this.#brushes = options.brushes ?? {};
  }

  get done() {
    return this.#index >= this.#ops.length;
  }

  /** Paints up to `budget` px of strokes, stopping early at `deadline` (performance.now() time). */
  advance(budget: number, deadline = Infinity) {
    while (budget > 0 && !this.done && performance.now() < deadline) {
      const op = this.#ops[this.#index];
      if ('coat' in op) {
        this.#options.onCoat();
        this.#index++;
      } else if ('kit' in op) {
        this.brush = this.#brushes[op.kit.tool] ??= new Brush(op.kit.tool);
        this.brush.prepare(op.kit);
        this.#options.onKit?.(op.kit);
        this.#index++;
      } else if (this.brush) budget -= this.#paint(op, this.brush, budget);
      else throw new Error('A demo has to take up a kit before it paints');
    }
  }

  #paint(op: StrokeOp, brush: Brush, budget: number) {
    if (!this.#stroke) {
      this.#stroke = new Stroke(this.#surface, brush, op);
      this.#stroke.to(...op.pts[0], op.press);
      this.#segment = 1;
      this.#along = 0;
    }
    if (op.dab) {
      this.#stroke.dab();
      this.#show(op, brush, ...op.pts[0], op.angle || 0);
      this.#lift();
      return DAB_COST;
    }
    const [x0, y0] = op.pts[this.#segment - 1],
      [x1, y1] = op.pts[this.#segment],
      length = Math.hypot(x1 - x0, y1 - y0) || 1;
    const next = Math.min(length, this.#along + Math.min(budget, HOP)),
      used = next - this.#along,
      f = next / length;
    this.#along = next;
    this.#stroke.to(x0 + (x1 - x0) * f, y0 + (y1 - y0) * f, op.press);
    this.#show(op, brush, x0 + (x1 - x0) * f, y0 + (y1 - y0) * f, op.angle ?? this.#stroke.angle ?? 0);
    if (next < length) return used;
    this.#segment++;
    this.#along = 0;
    if (this.#segment < op.pts.length) return used;
    this.#lift();
    return used + STROKE_COST;
  }

  #lift() {
    this.#stroke = null;
    this.#index++;
  }
  #show(op: StrokeOp, brush: Brush, x: number, y: number, angle: number) {
    this.at = {x, y, angle, tool: brush.id, part: op.part || 'full', press: op.press};
  }
}
