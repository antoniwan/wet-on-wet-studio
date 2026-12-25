/* One stroke in progress: turns pointer positions into evenly spaced contacts. */
export class Stroke {
  /** @param angle radians, or null to let the tool decide: follow the hand, or stay level */
  constructor(surface, brush, {angle = null, part = 'full'} = {}) {
    this.surface = surface;
    this.brush = brush;
    this.fixedAngle = angle;
    this.part = part;
    this.angle = null; // where a following brush has turned to
    this.rest = 0; // px since the last contact
    this.x = null;
    brush.dragging.fill(0);
  }

  #angleFor(dx, dy) {
    if (this.fixedAngle != null) return this.fixedAngle;
    if (!this.brush.tool.follow) return 0;
    let a = Math.atan2(dy, dx) + Math.PI / 2;
    if (this.angle != null) {
      // turn gradually, and never more than a half turn: a flat brush has two equal sides
      let e = a - this.angle;
      e = Math.atan2(Math.sin(e), Math.cos(e));
      if (Math.abs(e) > Math.PI / 2) e -= Math.sign(e) * Math.PI;
      a = this.angle + e * 0.25;
    }
    return (this.angle = a);
  }

  /** Moves to a point. The first call only sets the start. */
  to(x, y, press) {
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
    const spacing = this.brush.tool.spacing;
    let s = spacing - this.rest;
    while (s <= d) {
      const f = s / d;
      this.brush.touch(
        this.surface,
        this.x + dx * f,
        this.y + dy * f,
        this.#angleFor(dx, dy),
        this.press + (press - this.press) * f,
        this.part,
      );
      s += spacing;
    }
    this.rest = d - (s - spacing);
    this.x = x;
    this.y = y;
    this.press = press;
  }

  /** Taps where the stroke stands. */
  dab(press = this.press) {
    this.brush.dab(this.surface, this.x, this.y, this.fixedAngle ?? 0, press, this.part);
  }
}
