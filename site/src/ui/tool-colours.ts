/* The materials of the brushes and knives, used by the icons and by the large drawing. Each is a list of colours from
   the left side to the right, as [place in 0..1, colour]. */
export type Shades = readonly (readonly [number, string])[];

export const WOOD: Shades = [
  [0, '#6e3f1d'],
  [0.28, '#d79a5c'],
  [0.45, '#eab97c'],
  [1, '#7a4722'],
];
export const STEEL: Shades = [
  [0, '#6d757d'],
  [0.22, '#f7fafc'],
  [0.42, '#b9c1c8'],
  [0.8, '#7f8890'],
  [1, '#a8b0b7'],
];
export const BLADE: Shades = [
  [0, '#8b949c'],
  [0.3, '#eef2f5'],
  [0.46, '#ffffff'],
  [0.54, '#b4bcc3'],
  [1, '#7c858d'],
];
/** A sponge from light to dark: its raised parts, its body and its pores. */
export const SPONGE = {light: '#f0d596', body: '#d9b364', pore: '#8a5f26'};
/** A cotton rag: the cloth, and its folds in the light and in the shadow. */
export const CLOTH = {light: '#ffffff', body: '#ece7dc', fold: '#a59c8a'};
/** A stick of charcoal, from its light side to its dark one. */
export const COAL: Shades = [
  [0, '#4a494c'],
  [0.3, '#737176'],
  [0.55, '#3b3a3d'],
  [1, '#1c1b1d'],
];
export const GROOVE = '#3d444b';
