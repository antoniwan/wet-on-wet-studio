import type {ToolPart} from '../data/hold.ts';
import {HANDLE} from '../data/tools.ts';
import type {Brush} from './brush.ts';
import type {Surface} from './surface.ts';

const BEND_MOST = 6, // most contacts that one is split into where the brush turns
  BODY_SPLIT = 2; // contacts made out of one with body paint, whose furrows would show every contact as a notch

/** The angle of a brush that turns with the hand, moving in the direction dx, dy. It turns gradually from `before`, and
    never more than a half turn: a flat brush has two equal sides. */
export function followAngle(before: number | null, dx: number, dy: number) {
  const a = Math.atan2(dy, dx) + Math.PI / 2;
  if (before == null) return a;
  let e = a - before;
  e = Math.atan2(Math.sin(e), Math.cos(e));
  if (Math.abs(e) > Math.PI / 2) e -= Math.sign(e) * Math.PI;
  return before + e * 0.25;
}

/* One stroke in progress: turns pointer positions into evenly spaced contacts. */
export class Stroke {
  readonly surface: Surface;
  readonly brush: Brush;
  readonly part: ToolPart;
  readonly fixedAngle: number | null;
  angle: number | null = null; // where a following brush has turned to
  readonly #spacing: number; // px between contacts
  rest = 0; // px since the last contact
  x: number | null = null; // null until the stroke has a start
  y = 0;
  press = 0;
  #corner: [x: number, y: number, press: number] | null = null; // the last point of a curve, not reached yet

  /** @param angle radians, or null to let the tool decide: follow the hand, or stay level */
  constructor(surface: Surface, brush: Brush, {angle = null, part = 'full'}: {angle?: number | null; part?: ToolPart} = {}) {
    this.surface = surface;
    this.brush = brush;
    this.fixedAngle = angle;
    this.part = part;
    this.#spacing = part === 'handle' ? HANDLE.spacing : brush.tool.spacing;
    brush.dragging.fill(0);
  }

  #angleFor(dx: number, dy: number) {
    if (this.fixedAngle != null) return this.fixedAngle;
    if (!this.brush.tool.follow || this.part === 'handle') return 0;
    return (this.angle = followAngle(this.angle, dx, dy));
  }

  /** One contact, or several: with body paint, and where the brush turns, because its outer bristles then travel further
      than its centre. */
  #contact(x: number, y: number, vx: number, vy: number, press: number) {
    const spacing = this.#spacing,
      before = this.angle,
      angle = this.#angleFor(vx, vy),
      turn = this.fixedAngle == null && before != null && this.angle != null ? angle - before : 0,
      least = !this.surface.parts && this.brush.hasBody && this.part !== 'handle' ? BODY_SPLIT : 1,
      count = Math.min(BEND_MOST, Math.max(least, Math.round(1 + (Math.abs(turn) * this.brush.tool.width) / 2 / spacing)));
    for (let i = count - 1; i >= 0; i--) {
      const back = (i / count) * spacing;
      this.brush.touch(this.surface, x - vx * back, y - vy * back, angle - (turn * i) / count, press, this.part, {
        share: 1 / count,
        move: [(vx * spacing) / count, (vy * spacing) / count],
      });
    }
  }

  /** Moves along a smooth curve, for a hand whose positions arrive far apart. It runs from the middle of one pair of
      points to the middle of the next, so it stays half a step behind until `finish`. */
  curveTo(x: number, y: number, press: number) {
    if (this.x == null) {
      this.to(x, y, press);
      return;
    }
    const from = [this.x, this.y, this.press],
      corner = this.#corner,
      next = [x, y, press];
    this.#corner = [x, y, press];
    if (!corner) {
      this.to((from[0] + x) / 2, (from[1] + y) / 2, (from[2] + press) / 2);
      return;
    }
    const middle = corner.map((v, k) => (v + next[k]) / 2),
      length = Math.hypot(corner[0] - from[0], corner[1] - from[1]) + Math.hypot(middle[0] - corner[0], middle[1] - corner[1]),
      steps = Math.max(1, Math.ceil(length / this.#spacing));
    for (let i = 1; i <= steps; i++) {
      const t = i / steps,
        [px, py, pp] = corner.map((v, k) => (1 - t) ** 2 * from[k] + 2 * t * (1 - t) * v + t * t * middle[k]);
      this.to(px, py, pp);
    }
  }

  /** Paints the last part of a curve, up to its last point. */
  finish() {
    if (this.#corner) this.to(...this.#corner);
    this.#corner = null;
  }

  /** Moves to a point in a straight line. The first call only sets the start. */
  to(x: number, y: number, press: number) {
    if (this.x == null) {
      this.x = x;
      this.y = y;
      this.press = press;
      return;
    }
    const dx = x - this.x,
      dy = y - this.y,
      d = Math.hypot(dx, dy);
    if (d < 0.01) return;
    const spacing = this.#spacing;
    let s = spacing - this.rest;
    while (s <= d) {
      const f = s / d;
      this.#contact(this.x + dx * f, this.y + dy * f, dx / d, dy / d, this.press + (press - this.press) * f);
      s += spacing;
    }
    this.rest = d - (s - spacing);
    this.x = x;
    this.y = y;
    this.press = press;
  }

  /** Taps where the stroke stands. */
  dab(press = this.press) {
    if (this.x != null) this.brush.dab(this.surface, this.x, this.y, this.fixedAngle, press, this.part);
  }
}
