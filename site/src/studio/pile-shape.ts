/* The shape of a pile: paint put out with a knife: a few overlapping slabs, each pressed down, dragged and lifted off, so it
   ends in a ridge. Uses its own numbers and not the engine's random stream, because an extra call there would change
   every later stroke. */
const hash = (n: number) => {
  const s = Math.sin(n * 127.1 + 11.7) * 43758.5453;
  return s - Math.floor(s);
};
const smooth = (a: number, b: number, v: number) => {
  const t = Math.min(1, Math.max(0, (v - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
/** Of paint in a new pile. */
export const AMOUNT = 8450; // thickness added up over a pile

const HALF = 42, // the shape is worked out on a square of this many px to each side
  SIDE = HALF * 2 + 1;

/** @returns the thickness at a distance from the middle of the pile. `index` gives every pile its own shape. */
export function pileShape(index: number) {
  const r = (k: number) => hash(index * 17 + k),
    lean = -0.5 + r(0) * 1.0 + (index % 2 ? Math.PI : 0);
  const slabs = [0, 1, 2, 3].map(i => {
    const a = lean + (r(i + 1) - 0.5) * 1.5;
    return {
      cos: Math.cos(a),
      sin: Math.sin(a),
      x: (r(i + 5) - 0.5) * (i ? 17 : 3),
      y: (r(i + 9) - 0.5) * (i ? 19 : 3),
      long: i ? 19 + r(i + 13) * 9 : 37,
      wide: i ? 12 + r(i + 17) * 7 : 28,
      top: i ? 3.6 + i * 0.55 + r(i + 21) * 0.9 : 3.6,
      tilt: 0.12 + r(i + 25) * 0.3,
      phase: r(i + 29) * 6,
    };
  });
  const raw = (dx: number, dy: number) => {
    let h = 0;
    const wob = 1 + 0.06 * Math.sin(Math.atan2(dy, dx) * 5 + index) + 0.04 * Math.sin(Math.atan2(dy, dx) * 11 + index * 2);
    for (const s of slabs) {
      const x = dx - s.x,
        y = dy - s.y,
        u = (x * s.cos + y * s.sin) / s.long / wob,
        v = (-x * s.sin + y * s.cos) / s.wide / wob,
        q = Math.pow(Math.abs(u), 2.6) + Math.pow(Math.abs(v), 2.6);
      if (q >= 1) continue;
      const edge = 1 - smooth(0.12, 1, q), // rounded sides
        plane = s.top * (1 + s.tilt * u), // the knife was tilted
        lip = 1.5 * Math.exp(-((u - 0.72) ** 2) / 0.012) * (1 - v * v), // where it lifted off
        lines = 0.13 * Math.sin(v * 17 + s.phase + Math.sin(u * 3 + s.phase) * 0.8) + 0.07 * Math.sin(v * 41 + s.phase * 3);
      const top = (plane + lip + lines) * edge;
      // smooth maximum, so that slabs run into each other as soft paint does
      const k = 0.5,
        f = Math.min(1, Math.max(0, 0.5 + (0.5 * (top - h)) / k));
      h = h * (1 - f) + top * f + k * f * (1 - f) * Math.min(1, edge * 3);
    }
    return h * (1 - smooth(34, 39.5, Math.hypot(dx, dy)));
  };
  // soft paint has no sharp corners
  let grid = Float32Array.from({length: SIDE * SIDE}, (_, i) => raw((i % SIDE) - HALF, ((i / SIDE) | 0) - HALF));
  for (let pass = 0; pass < 2; pass++)
    grid = grid.map((v, i) => {
      const x = i % SIDE,
        y = (i / SIDE) | 0;
      if (!x || !y || x === SIDE - 1 || y === SIDE - 1) return 0;
      return (
        (v * 4 +
          (grid[i - 1] + grid[i + 1] + grid[i - SIDE] + grid[i + SIDE]) * 2 +
          grid[i - SIDE - 1] +
          grid[i - SIDE + 1] +
          grid[i + SIDE - 1] +
          grid[i + SIDE + 1]) /
        16
      );
    });
  const scale = AMOUNT / grid.reduce((a, b) => a + b);
  return (dx: number, dy: number) => grid[(Math.round(dy) + HALF) * SIDE + Math.round(dx) + HALF] * scale;
}
