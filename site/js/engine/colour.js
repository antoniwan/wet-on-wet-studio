/* Colour is stored as absorbance, -ln(linear reflectance), so mixing two paints is a weighted average that
   behaves like pigment: blue and yellow make green, white makes tints. */
export const PAINTS = {
  white: {name: 'Titanium White', hex: '#fbfaf6'},
  pblue: {name: 'Phthalo Blue', hex: '#07286b'},
  prus: {name: 'Prussian Blue', hex: '#0d2140'},
  black: {name: 'Midnight Black', hex: '#121116'},
  vandyke: {name: 'Van Dyke Brown', hex: '#2c1a12'},
  sienna: {name: 'Dark Sienna', hex: '#45200f'},
  crimson: {name: 'Alizarin Crimson', hex: '#650a22'},
  red: {name: 'Bright Red', hex: '#c92015'},
  indian: {name: 'Indian Yellow', hex: '#e08e08'},
  cad: {name: 'Cadmium Yellow', hex: '#f8ca08'},
  ochre: {name: 'Yellow Ochre', hex: '#b9832e'},
  sap: {name: 'Sap Green', hex: '#2d3d0e'},
  pgreen: {name: 'Phthalo Green', hex: '#063a30'},
};
/** The wet coat. Not a tube of paint, but it can be mixed like one. */
export const LIQUID = 'liquid';

const toLinear = v => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const toSrgb = v => (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055);

/** '#rrggbb' to [r, g, b] absorbance. */
export const absorb = hex =>
  [1, 3, 5].map(i => Math.min(5.9, -Math.log(Math.max(0.0028, toLinear(parseInt(hex.slice(i, i + 2), 16) / 255)))));

/** Absorbance of every paint, by key. */
export const ABSORBANCE = {[LIQUID]: absorb('#fcfbf8')};
for (const key in PAINTS) ABSORBANCE[key] = absorb(PAINTS[key].hex);

/** Absorbance 0..LUT_MAX to a 0..255 sRGB value. */
export const LUT_SIZE = 4096,
  LUT_MAX = 6;
export const LUT = new Float32Array(LUT_SIZE + 1);
for (let i = 0; i <= LUT_SIZE; i++) LUT[i] = 255 * toSrgb(Math.exp((-i / LUT_SIZE) * LUT_MAX));

export const cssColour = a =>
  'rgb(' + [0, 1, 2].map(i => Math.round(LUT[Math.min(LUT_SIZE, ((a[i] / LUT_MAX) * LUT_SIZE) | 0)])).join(',') + ')';

/** Every paint that a mix can hold, in a fixed order, then one more: paint lifted from the canvas, whose own mix is
    not recorded. A mix is stored as one share per entry. */
export const PARTS = [...Object.keys(PAINTS), LIQUID, 'canvas'];
export const CANVAS_PART = PARTS.length - 1;
export const LIQUID_PART = PARTS.indexOf(LIQUID);

/** {paintKey: parts} as shares that add up to 1, in the order of PARTS. */
export function shares(parts) {
  const out = new Float32Array(PARTS.length);
  let total = 0;
  for (const key in parts) total += parts[key];
  for (const key in parts) out[PARTS.indexOf(key)] = parts[key] / (total || 1);
  return out;
}

/** Mean absorbance: how strongly one part of a paint darkens or colours a mix. White is near 0, black near 5. */
export const strength = absorbance => (absorbance[0] + absorbance[1] + absorbance[2]) / 3;

/** What a mix is made of, largest amount first: [{key, colour, amount, effect}]. Amounts add up to 1. `effect` is each
    part's share of the light the mix absorbs, so a little of a strong paint can have a large effect.
    @param colour the mix's own absorbance, from which the colour of the canvas paint in it follows */
export function describeMix(parts, colour) {
  let total = 0;
  for (const v of parts) total += v;
  if (!(total > 0)) return [];
  const rest = [...colour],
    list = [];
  PARTS.forEach((key, i) => {
    const amount = parts[i] / total;
    if (i !== CANVAS_PART) for (let k = 0; k < 3; k++) rest[k] -= ABSORBANCE[key][k] * amount;
    if (amount > 0.005) list.push({key, amount, colour: i === CANVAS_PART ? rest.map(v => Math.max(0, v / amount)) : ABSORBANCE[key]});
  });
  const absorbed = list.reduce((sum, p) => sum + p.amount * strength(p.colour), 0);
  for (const p of list) p.effect = (p.amount * strength(p.colour)) / (absorbed || 1);
  return list.sort((a, b) => Math.round((b.amount - a.amount) * 1000)); // equal amounts keep their order
}

/** Mixes {paintKey: parts} into one absorbance. */
export function mix(parts) {
  let total = 0;
  const a = [0, 0, 0];
  for (const key in parts) {
    total += parts[key];
    for (let c = 0; c < 3; c++) a[c] += ABSORBANCE[key][c] * parts[key];
  }
  return a.map(v => v / (total || 1));
}

/** Lightness and the two hue axes (red to green, yellow to blue) as seen by the eye: the OKLab colour space. */
function seen(absorbance) {
  const [r, g, b] = absorbance.map(a => Math.exp(-a));
  const l = Math.cbrt(0.4122 * r + 0.5363 * g + 0.0515 * b),
    m = Math.cbrt(0.2119 * r + 0.6807 * g + 0.1074 * b),
    s = Math.cbrt(0.0883 * r + 0.2817 * g + 0.63 * b);
  return [0.2105 * l + 0.7936 * m - 0.0041 * s, 1.978 * l - 2.4286 * m + 0.4506 * s, 0.0259 * l + 0.7828 * m - 0.8087 * s];
}

/** How a mix differs from the one aimed for: {light, red, yellow}. Negative means darker, greener, bluer. */
export function difference(mixed, target) {
  const [a, b] = [seen(mixed), seen(target)];
  return {light: a[0] - b[0], red: a[1] - b[1], yellow: a[2] - b[2]};
}
