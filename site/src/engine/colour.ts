import {LIQUID, LIQUID_WHITE, PAINTS, type Mix, type MixKey} from '../data/paints.ts';
import {keysOf} from '../typed.ts';

/* Colour is stored as absorbance, -ln(linear reflectance), so mixing two paints is a weighted average that
   behaves like pigment: blue and yellow make green, white makes tints. */
/** Red, green and blue. In the engine, as absorbance. */
export type Rgb = [number, number, number];
/** Rgb, or a part of a typed array that holds it. */
export type RgbLike = ArrayLike<number>;

const toLinear = (v: number) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const toSrgb = (v: number) => (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055);

/** '#rrggbb' to [r, g, b] absorbance. */
export const absorb = (hex: string) =>
  [1, 3, 5].map(i => Math.min(5.9, -Math.log(Math.max(0.0028, toLinear(parseInt(hex.slice(i, i + 2), 16) / 255))))) as Rgb;

/** Absorbance of every paint, by key. */
export const ABSORBANCE = {[LIQUID]: absorb(LIQUID_WHITE.hex)} as Record<MixKey, Rgb>;
for (const key of keysOf(PAINTS)) ABSORBANCE[key] = absorb(PAINTS[key].hex);

export const paintName = (key: MixKey) => (key === LIQUID ? LIQUID_WHITE : PAINTS[key]).name;

/** Absorbance 0..LUT_MAX to a 0..255 sRGB value. */
export const LUT_SIZE = 4096,
  LUT_MAX = 6;
export const LUT = new Float32Array(LUT_SIZE + 1);
for (let i = 0; i <= LUT_SIZE; i++) LUT[i] = 255 * toSrgb(Math.exp((-i / LUT_SIZE) * LUT_MAX));

export const cssColour = (a: RgbLike) =>
  'rgb(' + [0, 1, 2].map(i => Math.round(LUT[Math.min(LUT_SIZE, ((a[i] / LUT_MAX) * LUT_SIZE) | 0)])).join(',') + ')';

/** Every paint that a mix can hold, in a fixed order, then one more: paint lifted from the canvas, whose own mix is
    not recorded. A mix is stored as one share per entry. */
export const CANVAS_KEY = 'canvas';
export type PartKey = MixKey | typeof CANVAS_KEY;
export const PARTS: PartKey[] = [...keysOf(PAINTS), LIQUID, CANVAS_KEY];
export const CANVAS_PART = PARTS.length - 1;
export const LIQUID_PART = PARTS.indexOf(LIQUID);

/** {paintKey: parts} as shares that add up to 1, in the order of PARTS. */
export function shares(parts: Mix) {
  const out = new Float32Array(PARTS.length);
  let total = 0;
  for (const key of keysOf(parts)) total += parts[key]!;
  for (const key of keysOf(parts)) out[PARTS.indexOf(key)] = parts[key]! / (total || 1);
  return out;
}

/** Mean absorbance: how strongly one part of a paint darkens or colours a mix. White is near 0, black near 5. */
export const strength = (absorbance: RgbLike) => (absorbance[0] + absorbance[1] + absorbance[2]) / 3;

/** One paint in a mix. */
export interface MixPart<Key = PartKey> {
  key: Key;
  colour: RgbLike;
  amount: number;
  effect: number;
}

/** What a mix is made of, largest amount first: Amounts add up to 1. `effect` is each
    part's share of the light the mix absorbs, so a little of a strong paint can have a large effect.
    @param colour the mix's own absorbance, from which the colour of the canvas paint in it follows */
export function describeMix(parts: Float32Array, colour: ArrayLike<number> & Iterable<number>): MixPart[] {
  let total = 0;
  for (const v of parts) total += v;
  if (!(total > 0)) return [];
  const rest = [...colour],
    list: MixPart[] = [];
  PARTS.forEach((key, i) => {
    const amount = parts[i] / total;
    if (key !== CANVAS_KEY) for (let k = 0; k < 3; k++) rest[k] -= ABSORBANCE[key][k] * amount;
    if (amount > 0.005)
      list.push({key, amount, effect: 0, colour: key === CANVAS_KEY ? rest.map(v => Math.max(0, v / amount)) : ABSORBANCE[key]});
  });
  const absorbed = list.reduce((sum, p) => sum + p.amount * strength(p.colour), 0);
  for (const p of list) p.effect = (p.amount * strength(p.colour)) / (absorbed || 1);
  return list.sort((a, b) => Math.round((b.amount - a.amount) * 1000)); // equal amounts keep their order
}

/** Mixes {paintKey: parts} into one absorbance. */
export function mix(parts: Mix): Rgb {
  let total = 0;
  const a: Rgb = [0, 0, 0];
  for (const key of keysOf(parts)) {
    total += parts[key]!;
    for (let c = 0; c < 3; c++) a[c] += ABSORBANCE[key][c] * parts[key]!;
  }
  return a.map(v => v / (total || 1)) as Rgb;
}

/** Lightness and the two hue axes (red to green, yellow to blue) as seen by the eye: the OKLab colour space. */
function seen(absorbance: Rgb): Rgb {
  const [r, g, b] = absorbance.map(a => Math.exp(-a));
  const l = Math.cbrt(0.4122 * r + 0.5363 * g + 0.0515 * b),
    m = Math.cbrt(0.2119 * r + 0.6807 * g + 0.1074 * b),
    s = Math.cbrt(0.0883 * r + 0.2817 * g + 0.63 * b);
  return [0.2105 * l + 0.7936 * m - 0.0041 * s, 1.978 * l - 2.4286 * m + 0.4506 * s, 0.0259 * l + 0.7828 * m - 0.8087 * s];
}

/** How a mix differs from the one aimed for: {light, red, yellow}. Negative means darker, greener, bluer. */
export function difference(mixed: Rgb, target: Rgb) {
  const [a, b] = [seen(mixed), seen(target)];
  return {light: a[0] - b[0], red: a[1] - b[1], yellow: a[2] - b[2]};
}
