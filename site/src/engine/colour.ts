import {
  CLEAR_MEDIUM,
  IMPASTO,
  IMPASTO_MEDIUM,
  LIQUID,
  LIQUID_WHITE,
  MEDIUM,
  PAINTS,
  type Mix,
  type MixKey,
  type PaintKey,
} from '../data/paints.ts';
import {keysOf} from '../typed.ts';

/* Colour is stored as absorption: the square root of K/S, the ratio of light absorbed to light scattered in the
   Kubelka-Munk theory of paint, for red, green and blue. Mixing two paints is a weighted average of it. That behaves
   like pigment: blue and yellow make green, and white makes clear tints. Averaging K/S itself would make dark paints far
   too strong. */
/** Red, green and blue. In the engine, as absorption. */
export type Rgb = [number, number, number];
/** Rgb, or a part of a typed array that holds it. */
export type RgbLike = ArrayLike<number>;

const toLinear = (v: number) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const toSrgb = (v: number) => (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055);

const DARKEST = 0.0028; // least light that any paint reflects

/** Absorption from the share of light that is reflected, and back. */
const absorption = (reflected: number) => (1 - reflected) / Math.sqrt(2 * reflected);
const reflection = (a: number) => 1 + a * a - a * Math.sqrt(a * a + 2);

/** Absorption from absorbance, -ln(reflectance), which paintings were stored as before. */
export const fromAbsorbance = (absorbance: number) => Math.SQRT2 * Math.sinh(absorbance / 2);

/** '#rrggbb' to [r, g, b] absorption. */
export const absorb = (hex: string) =>
  [1, 3, 5].map(i => absorption(Math.max(DARKEST, toLinear(parseInt(hex.slice(i, i + 2), 16) / 255)))) as Rgb;

/** Absorption of every paint, by key. The two mediums absorb nothing. */
export const ABSORPTION = {[LIQUID]: absorb(LIQUID_WHITE.hex), [MEDIUM]: [0, 0, 0], [IMPASTO]: [0, 0, 0]} as Record<MixKey, Rgb>;
for (const key of keysOf(PAINTS)) ABSORPTION[key] = absorb(PAINTS[key].hex);

const NOT_PAINTS = {[LIQUID]: LIQUID_WHITE, [MEDIUM]: CLEAR_MEDIUM, [IMPASTO]: IMPASTO_MEDIUM};
export const paintName = (key: MixKey) => (key in NOT_PAINTS ? NOT_PAINTS[key as keyof typeof NOT_PAINTS] : PAINTS[key as PaintKey]).name;

/** The colours of clear medium and of impasto medium on the palette and the brush. */
const GEL = absorb(CLEAR_MEDIUM.hex),
  PASTE = absorb(IMPASTO_MEDIUM.hex);

/* Impasto medium keeps the colour of the paint, up to equal parts: the layer is so thick that half the pigment still hides
   what is below. With more medium, more and more shows through, and alone it is clear. A mix is stored with the medium
   averaged in as if it were a paint without absorption, so mixing needs no rule of its own. Whoever shows a mix or lays it
   on the canvas takes the medium out again, with these. */
const HIDES_UP_TO = 0.5; // share of impasto medium
/** How transparent impasto medium makes the paint, 0 to 1. @param paste its share of the mix */
export const pasteClear = (paste: number) => (paste > HIDES_UP_TO ? ((paste - HIDES_UP_TO) / (1 - HIDES_UP_TO)) ** 2 : 0);
/** What to multiply the stored colour, and the share of clear medium, by. */
export const pasteScale = (paste: number) => (paste > 0.999 ? 0 : (1 - pasteClear(paste)) / (1 - paste));

/** How a mix looks on the palette and the brush, where nothing shows through it. Written into `out`.
    @param colours and `parts` hold many mixes, and this is about number `i` */
export function inBulk(colours: Float32Array, parts: Float32Array, i: number, out: Rgb = [0, 0, 0]) {
  const at = i * PARTS.length,
    paste = parts[at + IMPASTO_PART],
    clear = parts[at + MEDIUM_PART],
    scale = paste ? pasteScale(paste) : 1,
    own = paste ? pasteClear(paste) : 0;
  for (let k = 0; k < 3; k++) out[k] = (colours[i * 3 + k] + GEL[k] * clear) * scale + PASTE[k] * own;
  return out;
}
/** The colour of a mix as it goes on the canvas. */
export const laidColour = (a: Rgb, parts: Float32Array) => a.map(v => v * pasteScale(parts[IMPASTO_PART])) as Rgb;

/** Absorbance 0..LUT_MAX to a 0..255 sRGB value. */
export const LUT_SIZE = 4096,
  LUT_MAX = 6;
export const LUT = new Float32Array(LUT_SIZE + 1);
for (let i = 0; i <= LUT_SIZE; i++) LUT[i] = 255 * toSrgb(Math.exp((-i / LUT_SIZE) * LUT_MAX));

/** Absorption 0..DEPTH_MAX to absorbance. Light is added to absorbance, and LUT turns that into a value for the screen. */
export const DEPTH_SIZE = 16384,
  DEPTH_MAX = 14;
export const DEPTH = Float32Array.from({length: DEPTH_SIZE + 1}, (_, i) => -Math.log(reflection((i / DEPTH_SIZE) * DEPTH_MAX)));

export const screenColour = (a: RgbLike) => [0, 1, 2].map(i => Math.round(255 * toSrgb(reflection(a[i])))) as Rgb;
export const cssColour = (a: RgbLike) => `rgb(${screenColour(a).join(',')})`;

/** Every paint that a mix can hold, in a fixed order, and paint lifted from the canvas, whose own mix is not recorded. A mix
    is stored as one share per entry, so the places are fixed: add new entries at the end, whatever the order of PAINTS. See
    currentParts. */
export const CANVAS_KEY = 'canvas';
export type PartKey = MixKey | typeof CANVAS_KEY;
export const PARTS: PartKey[] = [
  ...(['white', 'pblue', 'prus', 'black', 'vandyke', 'sienna', 'crimson', 'red', 'indian', 'cad', 'ochre', 'sap', 'pgreen'] as const),
  LIQUID,
  CANVAS_KEY,
  MEDIUM, // since version 3.0.0
  IMPASTO, // since version 3.5.0
  ...(['ultra', 'bsienna', 'umber', 'magenta', 'cerulean'] as const), // since version 3.6.0
];
export const CANVAS_PART = PARTS.indexOf(CANVAS_KEY);
export const LIQUID_PART = PARTS.indexOf(LIQUID);
export const MEDIUM_PART = PARTS.indexOf(MEDIUM);
export const IMPASTO_PART = PARTS.indexOf(IMPASTO);

/** Shares for `count` mixes that may have been stored when PARTS had fewer entries. */
export function currentParts(parts: Float32Array, count: number) {
  const before = parts.length / count;
  if (before === PARTS.length) return parts;
  const out = new Float32Array(count * PARTS.length);
  for (let i = 0; i < count; i++) out.set(parts.subarray(i * before, (i + 1) * before), i * PARTS.length);
  return out;
}

/** {paintKey: parts} as shares that add up to 1, in the order of PARTS. */
export function shares(parts: Mix) {
  const out = new Float32Array(PARTS.length);
  let total = 0;
  for (const key of keysOf(parts)) total += parts[key]!;
  for (const key of keysOf(parts)) out[PARTS.indexOf(key)] = parts[key]! / (total || 1);
  return out;
}

/** Mean absorption: how strongly one part of a paint darkens or colours a mix. White is near 0, black near 8. */
export const strength = (a: RgbLike) => (a[0] + a[1] + a[2]) / 3;

/** One paint in a mix. */
export interface MixPart<Key = PartKey> {
  key: Key;
  colour: RgbLike;
  amount: number;
  effect: number;
}

/** What a mix is made of, largest amount first: Amounts add up to 1. `effect` is each
    part's share of the absorption of the mix, so a little of a strong paint can have a large effect.
    @param colour the mix's own absorption, from which the colour of the canvas paint in it follows */
export function describeMix(parts: Float32Array, colour: ArrayLike<number> & Iterable<number>): MixPart[] {
  let total = 0;
  for (const v of parts) total += v;
  if (!(total > 0)) return [];
  const rest = [...colour],
    list: MixPart[] = [];
  PARTS.forEach((key, i) => {
    const amount = parts[i] / total;
    if (key !== CANVAS_KEY) for (let k = 0; k < 3; k++) rest[k] -= ABSORPTION[key][k] * amount;
    if (amount > 0.005)
      list.push({key, amount, effect: 0, colour: key === CANVAS_KEY ? rest.map(v => Math.max(0, v / amount)) : ABSORPTION[key]});
  });
  const absorbed = list.reduce((sum, p) => sum + p.amount * strength(p.colour), 0);
  for (const p of list) {
    p.effect = (p.amount * strength(p.colour)) / (absorbed || 1);
    if (p.key === MEDIUM) p.colour = GEL;
    if (p.key === IMPASTO) p.colour = PASTE;
  }
  return list.sort((a, b) => Math.round((b.amount - a.amount) * 1000)); // equal amounts keep their order
}

/** Mixes {paintKey: parts} into one absorption. */
export function mix(parts: Mix): Rgb {
  let total = 0;
  const a: Rgb = [0, 0, 0];
  for (const key of keysOf(parts)) {
    total += parts[key]!;
    for (let c = 0; c < 3; c++) a[c] += ABSORPTION[key][c] * parts[key]!;
  }
  return a.map(v => v / (total || 1)) as Rgb;
}

/** Lightness and the two hue axes (red to green, yellow to blue) as seen by the eye: the OKLab colour space. */
function seen(colour: Rgb): Rgb {
  const [r, g, b] = colour.map(reflection);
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
