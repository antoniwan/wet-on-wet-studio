/* Light on wet paint, from the top left. Flat paint keeps exactly its own colour. */
const TOWARD = unit(-0.5, -0.62, 0.95), // the direction of the light
  HALF = unit(TOWARD[0], TOWARD[1], TOWARD[2] + 1), // halfway between the light and the eye
  STEEP = 0.9, // how strongly steep edges are held back, so that they do not turn black or white
  SOFT = 0.62, // share of the light that depends on the slope; the rest comes from all sides
  FLAT_SHINE = sharpen(HALF[2]);

/** v to the power 32, which keeps a highlight small. Written out because this runs for every pixel. */
function sharpen(v: number) {
  v *= v;
  v *= v;
  v *= v;
  v *= v;
  return v * v;
}

function unit(x: number, y: number, z: number): [number, number, number] {
  const length = Math.hypot(x, y, z);
  return [x / length, y / length, z / length];
}

/* How far a slope of `s` px per px turns the surface, from tables because this runs for every pixel. N is how much it
   still faces up, and ACROSS is how much it faces sideways, per unit of s. */
const TURNS = 2048,
  STEEPEST = 8, // slopes beyond this look the same
  PER_SLOPE = TURNS / STEEPEST,
  table = (value: (s: number) => number) => Float32Array.from({length: TURNS + 1}, (_, i) => value(i / PER_SLOPE)),
  held = (s: number) => 1 / (1 + STEEP * s),
  N = table(s => 1 / Math.hypot(1, s * held(s))),
  ACROSS = table(s => held(s) / Math.hypot(1, s * held(s)));

/** -ln(1 + v) for v from -0.7 to 0.7 */
const LOGS = 2048,
  LOG_FROM = -0.7,
  LOG = Float32Array.from({length: LOGS + 1}, (_, i) => -Math.log1p(LOG_FROM * (1 - (2 * i) / LOGS))),
  PER_LOG = LOGS / (-2 * LOG_FROM),
  [X, Y, Z] = TOWARD;

/** How a slope is lit: `dim` is added to the paint's absorbance, so less light makes it larger, and `shine` is the
    strength of the highlight, 0 to 1. The same object is used again for every pixel. */
export const lit = {dim: 0, shine: 0};

/** @param dx how much the surface rises to the right, in px of height per px
    @param dy and downward */
export function lightOn(dx: number, dy: number) {
  const at = (Math.sqrt(dx * dx + dy * dy) * PER_SLOPE + 0.5) | 0,
    turn = at < TURNS ? at : TURNS,
    up = N[turn],
    across = ACROSS[turn],
    more = SOFT * ((Z * up - (dx * X + dy * Y) * across) / Z - 1),
    facing = HALF[2] * up - (dx * HALF[0] + dy * HALF[1]) * across;
  lit.dim = LOG[((more - LOG_FROM) * PER_LOG + 0.5) | 0];
  lit.shine = facing > HALF[2] ? sharpen(facing) - FLAT_SHINE : 0;
  return lit;
}
