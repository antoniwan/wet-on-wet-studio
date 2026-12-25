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
