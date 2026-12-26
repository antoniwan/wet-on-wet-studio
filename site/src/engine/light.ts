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

/** How a slope is lit: `dim` is added to the paint's absorbance, so less light makes it larger, and `shine` is the
    strength of the highlight, 0 to 1. The same object is used again for every pixel. */
export const lit = {dim: 0, shine: 0};

/** @param dx how much the surface rises to the right, in px of height per px
    @param dy and downward */
export function lightOn(dx: number, dy: number) {
  const hold = 1 / (1 + STEEP * Math.sqrt(dx * dx + dy * dy)),
    x = dx * hold,
    y = dy * hold,
    n = 1 / Math.sqrt(1 + x * x + y * y);
  const more = SOFT * (((TOWARD[2] - x * TOWARD[0] - y * TOWARD[1]) * n) / TOWARD[2] - 1),
    facing = (HALF[2] - x * HALF[0] - y * HALF[1]) * n;
  lit.dim = (-more * (6 + more)) / (6 + 4 * more); // -ln(1 + more), closely enough and much faster
  lit.shine = facing > HALF[2] ? sharpen(facing) - FLAT_SHINE : 0;
  return lit;
}
