/* The paints. Their order is the order in which paints are printed. PALETTE.rows has the order on the palette. */
export interface Paint {
  name: string;
  hex: string;
}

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
  ultra: {name: 'Ultramarine Blue', hex: '#161f70'},
  bsienna: {name: 'Burnt Sienna', hex: '#7a341e'},
  umber: {name: 'Burnt Umber', hex: '#3e2a1b'},
  magenta: {name: 'Quinacridone Magenta', hex: '#7f0f42'},
  cerulean: {name: 'Cerulean Blue', hex: '#2069a2'},
} satisfies Record<string, Paint>;
export type PaintKey = keyof typeof PAINTS;

/** The key of the wet coat. Not a tube of paint, but it can be mixed like one. */
export const LIQUID = 'liquid';
export const LIQUID_WHITE: Paint = {name: 'Liquid white', hex: '#fcfbf8'};

/** The key of the clear medium: oil without pigment. It makes paint transparent, for glazes. */
export const MEDIUM = 'medium';
/** The colour is how it looks on the palette and the brush. On the canvas it has none. */
export const CLEAR_MEDIUM: Paint = {name: 'Clear medium', hex: '#dcc078'};

/** The key of the impasto medium: a stiff paste without pigment. It gives paint body, so that strokes stand up. */
export const IMPASTO = 'impasto';
/** The colour is how it looks on the palette and the brush. On the canvas it has none. */
export const IMPASTO_MEDIUM: Paint = {name: 'Impasto medium', hex: '#d3cfc2'};

/** Everything that can go into a mix. */
export type MixKey = PaintKey | typeof LIQUID | typeof MEDIUM | typeof IMPASTO;
/** How many parts of each paint. The order is the order in which they are added up. */
export type Mix = Partial<Record<MixKey, number>>;
