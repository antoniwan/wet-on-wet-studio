/* One seeded random stream (mulberry32) for the whole engine, so the same strokes always give the same paint. */
let state = 7;

export function reseed(seed: number) {
  state = seed;
}

/** Runs `make` on a stream of its own, so that it neither depends on what was painted before nor changes it. */
export function apart<T>(seed: number, make: () => T): T {
  const before = state;
  state = seed;
  const made = make();
  state = before;
  return made;
}

export function random() {
  state = (state + 0x6d2b79f5) | 0;
  let t = Math.imul(state ^ (state >>> 15), 1 | state);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

/** Smooth value noise in 0..1, w by h, with features about `cell` pixels across. */
export function noise(w: number, h: number, cell: number) {
  const gridW = Math.ceil(w / cell) + 2,
    gridH = Math.ceil(h / cell) + 2;
  const grid = new Float32Array(gridW * gridH),
    out = new Float32Array(w * h);
  for (let i = 0; i < grid.length; i++) grid[i] = random();
  for (let y = 0; y < h; y++) {
    const fy = y / cell,
      iy = fy | 0;
    let ty = fy - iy;
    ty = ty * ty * (3 - 2 * ty);
    for (let x = 0; x < w; x++) {
      const fx = x / cell,
        ix = fx | 0,
        p = iy * gridW + ix;
      let tx = fx - ix;
      tx = tx * tx * (3 - 2 * tx);
      out[y * w + x] = (grid[p] * (1 - tx) + grid[p + 1] * tx) * (1 - ty) + (grid[p + gridW] * (1 - tx) + grid[p + gridW + 1] * tx) * ty;
    }
  }
  return out;
}
