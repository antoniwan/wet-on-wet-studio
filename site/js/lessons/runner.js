import {Brush, Stroke} from '../engine/index.js';

const DAB_COST = 45,
  STROKE_COST = 12; // what a tap or lifting the brush uses of the budget, in px

/** How much painting a list of instructions is, in the px that `advance` counts. */
export const lengthOf = ops =>
  ops.reduce((sum, {pts, dab}) => {
    if (!pts) return sum;
    if (dab) return sum + DAB_COST;
    return pts.reduce((s, p, i) => (i ? s + Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]) : s), sum + STROKE_COST);
  }, 0);

/* Paints a demo's instructions a little at a time, so that the page can show it happening. */
export class DemoRunner {
  /** @param onCoat lays the fresh coat   @param onKit told each time a kit is taken up
      @param brushes brushes to go on using, by tool   @param hop longest single move, px */
  constructor(surface, ops, {onCoat, onKit = () => {}, brushes = {}, hop = 160}) {
    Object.assign(this, {surface, ops, onCoat, onKit, brushes, hop});
    this.index = 0;
    this.brush = null;
    this.stroke = null;
    this.at = null; // where the brush is: {x, y, angle, tool, part, press}
  }

  get done() {
    return this.index >= this.ops.length;
  }

  /** Paints up to `budget` px of strokes, stopping early at `deadline` (performance.now() time). */
  advance(budget, deadline = Infinity) {
    while (budget > 0 && !this.done && performance.now() < deadline) {
      const op = this.ops[this.index];
      if (op.coat) {
        this.onCoat();
        this.index++;
      } else if (op.kit) {
        this.brush = this.brushes[op.kit.tool] ??= new Brush(op.kit.tool);
        this.brush.prepare(op.kit);
        this.onKit(op.kit);
        this.index++;
      } else budget -= this.#paint(op, budget);
    }
  }

  #paint(op, budget) {
    if (!this.stroke) {
      this.stroke = new Stroke(this.surface, this.brush, op);
      this.stroke.to(...op.pts[0], op.press);
      this.segment = 1;
      this.along = 0;
    }
    if (op.dab) {
      this.stroke.dab();
      this.#show(op, ...op.pts[0], op.angle || 0);
      this.#lift();
      return DAB_COST;
    }
    const [x0, y0] = op.pts[this.segment - 1],
      [x1, y1] = op.pts[this.segment],
      length = Math.hypot(x1 - x0, y1 - y0) || 1;
    const next = Math.min(length, this.along + Math.min(budget, this.hop)),
      used = next - this.along,
      f = next / length;
    this.along = next;
    this.stroke.to(x0 + (x1 - x0) * f, y0 + (y1 - y0) * f, op.press);
    this.#show(op, x0 + (x1 - x0) * f, y0 + (y1 - y0) * f, op.angle ?? this.stroke.angle ?? 0);
    if (next < length) return used;
    this.segment++;
    this.along = 0;
    if (this.segment < op.pts.length) return used;
    this.#lift();
    return used + STROKE_COST;
  }

  #lift() {
    this.stroke = null;
    this.index++;
  }
  #show(op, x, y, angle) {
    this.at = {x, y, angle, tool: this.brush.id, part: op.part || 'full', press: op.press};
  }
}
