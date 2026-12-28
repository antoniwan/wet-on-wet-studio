/* The library of paints. The keys are saved with the visitor's palettes, so do not rename or remove one. SHELVES has the order in
   which they are listed and printed, and PALETTE.rows the order on the palette. */
export interface Paint {
  name: string;
  hex: string;
}
export interface TubePaint extends Paint {
  /** Colour Index names of the pigments that are usual in this paint, or '' if there is no usual one. */
  pigment: string;
  /** How much a layer of the real paint hides. Only information: the studio's paints all hide equally well. */
  cover: keyof typeof COVER;
}
export const COVER = {opaque: 'Opaque', semi: 'Semi-transparent', transparent: 'Transparent'};

export const PAINTS = {
  // the first thirteen, and the five of version 3.6.0
  white: {name: 'Titanium White', hex: '#fbfaf6', pigment: 'PW6', cover: 'opaque'},
  pblue: {name: 'Phthalo Blue', hex: '#07286b', pigment: 'PB15', cover: 'transparent'},
  prus: {name: 'Prussian Blue', hex: '#0d2140', pigment: 'PB27', cover: 'transparent'},
  black: {name: 'Midnight Black', hex: '#121116', pigment: '', cover: 'semi'},
  vandyke: {name: 'Van Dyke Brown', hex: '#2c1a12', pigment: 'NBr8, PBr7', cover: 'semi'},
  sienna: {name: 'Dark Sienna', hex: '#45200f', pigment: 'PBr7', cover: 'semi'},
  crimson: {name: 'Alizarin Crimson', hex: '#650a22', pigment: 'PR83', cover: 'transparent'},
  red: {name: 'Bright Red', hex: '#c92015', pigment: 'PR254', cover: 'semi'},
  indian: {name: 'Indian Yellow', hex: '#e08e08', pigment: 'PY139, PR101', cover: 'transparent'},
  cad: {name: 'Cadmium Yellow', hex: '#f8ca08', pigment: 'PY35', cover: 'opaque'},
  ochre: {name: 'Yellow Ochre', hex: '#b9832e', pigment: 'PY43', cover: 'semi'},
  sap: {name: 'Sap Green', hex: '#2d3d0e', pigment: 'PY110, PB15', cover: 'transparent'},
  pgreen: {name: 'Phthalo Green', hex: '#063a30', pigment: 'PG7', cover: 'transparent'},
  ultra: {name: 'Ultramarine Blue', hex: '#161f70', pigment: 'PB29', cover: 'transparent'},
  bsienna: {name: 'Burnt Sienna', hex: '#7a341e', pigment: 'PR101', cover: 'semi'},
  umber: {name: 'Burnt Umber', hex: '#3e2a1b', pigment: 'PBr7', cover: 'semi'},
  magenta: {name: 'Quinacridone Magenta', hex: '#7f0f42', pigment: 'PR122', cover: 'transparent'},
  cerulean: {name: 'Cerulean Blue', hex: '#2069a2', pigment: 'PB35', cover: 'opaque'},
  // the library
  zinc: {name: 'Zinc White', hex: '#f8f8f6', pigment: 'PW4', cover: 'transparent'},
  lead: {name: 'Lead White', hex: '#f7f3e6', pigment: 'PW1', cover: 'semi'},
  unbleached: {name: 'Unbleached Titanium', hex: '#e3d5b8', pigment: 'PW6', cover: 'opaque'},
  lemon: {name: 'Cadmium Lemon', hex: '#f6e01c', pigment: 'PY35', cover: 'opaque'},
  hansa: {name: 'Hansa Yellow Light', hex: '#f4dc08', pigment: 'PY3', cover: 'semi'},
  bismuth: {name: 'Bismuth Yellow', hex: '#f7d90e', pigment: 'PY184', cover: 'opaque'},
  cadyd: {name: 'Cadmium Yellow Deep', hex: '#f2a407', pigment: 'PY35, PO20', cover: 'opaque'},
  naples: {name: 'Naples Yellow', hex: '#e8c47a', pigment: 'PBr24', cover: 'opaque'},
  aureolin: {name: 'Cobalt Yellow', hex: '#cf9a10', pigment: 'PY40', cover: 'transparent'},
  nickel: {name: 'Nickel Azo Yellow', hex: '#b36d06', pigment: 'PY150', cover: 'transparent'},
  cado: {name: 'Cadmium Orange', hex: '#e95f0c', pigment: 'PO20', cover: 'opaque'},
  pyrorange: {name: 'Pyrrole Orange', hex: '#df3f0d', pigment: 'PO73', cover: 'semi'},
  cadrl: {name: 'Cadmium Red Light', hex: '#d22f17', pigment: 'PR108', cover: 'opaque'},
  cadrm: {name: 'Cadmium Red Medium', hex: '#b01a1a', pigment: 'PR108', cover: 'opaque'},
  cadrd: {name: 'Cadmium Red Deep', hex: '#7e1418', pigment: 'PR108', cover: 'opaque'},
  qred: {name: 'Quinacridone Red', hex: '#a81330', pigment: 'PV19', cover: 'transparent'},
  anthra: {name: 'Anthraquinone Red', hex: '#720e1b', pigment: 'PR177', cover: 'transparent'},
  perylene: {name: 'Perylene Maroon', hex: '#4d1214', pigment: 'PR179', cover: 'semi'},
  qrose: {name: 'Quinacridone Rose', hex: '#96103f', pigment: 'PV19', cover: 'transparent'},
  cobviolet: {name: 'Cobalt Violet', hex: '#6a2c80', pigment: 'PV14', cover: 'semi'},
  manviolet: {name: 'Manganese Violet', hex: '#5b2464', pigment: 'PV16', cover: 'semi'},
  ultraviolet: {name: 'Ultramarine Violet', hex: '#432a6e', pigment: 'PV15', cover: 'semi'},
  dioxazine: {name: 'Dioxazine Purple', hex: '#220f3a', pigment: 'PV23', cover: 'transparent'},
  cobalt: {name: 'Cobalt Blue', hex: '#123c95', pigment: 'PB28', cover: 'semi'},
  indanthrone: {name: 'Indanthrone Blue', hex: '#141a40', pigment: 'PB60', cover: 'transparent'},
  cobteal: {name: 'Cobalt Teal', hex: '#1b9f98', pigment: 'PG50', cover: 'opaque'},
  cobturq: {name: 'Cobalt Turquoise', hex: '#0a5f72', pigment: 'PB36', cover: 'opaque'},
  pturq: {name: 'Phthalo Turquoise', hex: '#053244', pigment: 'PB15, PG7', cover: 'transparent'},
  viridian: {name: 'Viridian', hex: '#0d4a3b', pigment: 'PG18', cover: 'transparent'},
  pgreeny: {name: 'Phthalo Green YS', hex: '#0a4a24', pigment: 'PG36', cover: 'transparent'},
  cobgreen: {name: 'Cobalt Green', hex: '#2f6f55', pigment: 'PG50, PG26', cover: 'semi'},
  lightgreen: {name: 'Permanent Green Light', hex: '#3c9a30', pigment: 'PY74, PG7', cover: 'semi'},
  chromium: {name: 'Chromium Oxide Green', hex: '#4c6636', pigment: 'PG17', cover: 'opaque'},
  terre: {name: 'Terre Verte', hex: '#535f47', pigment: 'PG23', cover: 'transparent'},
  greengold: {name: 'Green Gold', hex: '#6a660c', pigment: 'PY129', cover: 'transparent'},
  olive: {name: 'Olive Green', hex: '#3d3a12', pigment: 'PY110, PBk6', cover: 'transparent'},
  goldochre: {name: 'Gold Ochre', hex: '#b5701c', pigment: 'PY42', cover: 'semi'},
  tyellow: {name: 'Transparent Yellow Oxide', hex: '#96590f', pigment: 'PY42', cover: 'transparent'},
  rsienna: {name: 'Raw Sienna', hex: '#8f5c22', pigment: 'PY43', cover: 'semi'},
  venetian: {name: 'Venetian Red', hex: '#933622', pigment: 'PR101', cover: 'opaque'},
  indianred: {name: 'Indian Red', hex: '#6d2c28', pigment: 'PR101', cover: 'opaque'},
  marsviolet: {name: 'Mars Violet', hex: '#4c2829', pigment: 'PR101', cover: 'opaque'},
  tred: {name: 'Transparent Red Oxide', hex: '#6e2a10', pigment: 'PR101', cover: 'transparent'},
  rumber: {name: 'Raw Umber', hex: '#40331f', pigment: 'PBr7', cover: 'semi'},
  ngrey: {name: 'Neutral Grey', hex: '#7b7b79', pigment: 'PW6, PBk9', cover: 'opaque'},
  davys: {name: "Davy's Grey", hex: '#666a5e', pigment: 'PBk19', cover: 'semi'},
  graphite: {name: 'Graphite Grey', hex: '#4b4c4f', pigment: 'PBk10', cover: 'opaque'},
  payne: {name: "Payne's Grey", hex: '#1e2630', pigment: 'PB29, PBk6', cover: 'semi'},
  peryleneb: {name: 'Perylene Green', hex: '#18231c', pigment: 'PBk31', cover: 'transparent'},
  ivory: {name: 'Ivory Black', hex: '#1a191a', pigment: 'PBk9', cover: 'semi'},
  mars: {name: 'Mars Black', hex: '#1b1816', pigment: 'PBk11', cover: 'opaque'},
  lamp: {name: 'Lamp Black', hex: '#131418', pigment: 'PBk6', cover: 'opaque'},
} satisfies Record<string, TubePaint>;
export type PaintKey = keyof typeof PAINTS;

/** The paints by colour, light to dark. A new paint gets its place here and in PALETTE.rows. */
export const SHELVES: {name: string; paints: PaintKey[]}[] = [
  {name: 'Whites', paints: ['white', 'zinc', 'lead', 'unbleached']},
  {name: 'Yellows', paints: ['lemon', 'hansa', 'bismuth', 'cad', 'cadyd', 'naples', 'aureolin', 'indian', 'nickel']},
  {name: 'Oranges and reds', paints: ['cado', 'pyrorange', 'cadrl', 'red', 'cadrm', 'cadrd', 'qred', 'anthra', 'crimson', 'perylene']},
  {name: 'Pinks and violets', paints: ['qrose', 'magenta', 'cobviolet', 'manviolet', 'ultraviolet', 'dioxazine']},
  {name: 'Blues', paints: ['cerulean', 'cobalt', 'ultra', 'pblue', 'prus', 'indanthrone']},
  {
    name: 'Turquoises and greens',
    paints: [
      'cobteal',
      'cobturq',
      'pturq',
      'pgreen',
      'viridian',
      'pgreeny',
      'cobgreen',
      'lightgreen',
      'chromium',
      'terre',
      'greengold',
      'sap',
      'olive',
    ],
  },
  {
    name: 'Earths',
    paints: [
      'ochre',
      'goldochre',
      'tyellow',
      'rsienna',
      'venetian',
      'indianred',
      'marsviolet',
      'tred',
      'bsienna',
      'sienna',
      'rumber',
      'umber',
      'vandyke',
    ],
  },
  {name: 'Greys and blacks', paints: ['ngrey', 'davys', 'graphite', 'payne', 'peryleneb', 'ivory', 'mars', 'lamp', 'black']},
];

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
