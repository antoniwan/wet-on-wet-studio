import {IMPASTO, MEDIUM, type MixKey, type PaintKey} from './paints.ts';

/* The mixing palette: its size, which paints can stand on it, and where. */
export const PALETTE = {
  width: 720, // px
  height: 480,
  ground: '#dedcd6',
  weave: 0.012,
  /** Every paint, in the order in which they stand and are listed: light to dark, from left to right. The visitor chooses
      which are set out. Those of the first list stand in the back row. Those of the second stand in front of them, after
      liquid white. */
  rows: [
    [
      'white',
      'zinc',
      'lead',
      'unbleached',
      'lemon',
      'hansa',
      'bismuth',
      'cad',
      'cadyd',
      'naples',
      'aureolin',
      'indian',
      'nickel',
      'ochre',
      'goldochre',
      'tyellow',
      'rsienna',
      'cado',
      'pyrorange',
      'cadrl',
      'red',
      'cadrm',
      'cadrd',
      'qred',
      'anthra',
      'crimson',
      'perylene',
      'qrose',
      'magenta',
      'venetian',
      'indianred',
      'marsviolet',
      'tred',
      'bsienna',
      'sienna',
    ],
    [
      'lightgreen',
      'greengold',
      'olive',
      'terre',
      'chromium',
      'sap',
      'cobgreen',
      'pgreeny',
      'viridian',
      'pgreen',
      'cobteal',
      'cobturq',
      'pturq',
      'cerulean',
      'cobalt',
      'pblue',
      'ultra',
      'indanthrone',
      'prus',
      'ultraviolet',
      'cobviolet',
      'manviolet',
      'dioxazine',
      'rumber',
      'umber',
      'vandyke',
      'ngrey',
      'davys',
      'graphite',
      'payne',
      'peryleneb',
      'ivory',
      'mars',
      'lamp',
      'black',
    ],
  ] as PaintKey[][],
  /** The third row, two places apart because their names stand beside them. These are always set out. The rest of the space
      is for mixing. */
  mediums: [MEDIUM, IMPASTO] as MixKey[],
  /** The paints set out until the visitor chooses. Palettes stored before version 3.6.0 have these too. */
  standard: [
    'white',
    'cad',
    'indian',
    'ochre',
    'red',
    'crimson',
    'sienna',
    'sap',
    'pgreen',
    'pblue',
    'prus',
    'vandyke',
    'black',
  ] as PaintKey[],
  apart: 204, // px from one medium to the next
  first: {x: 54, y: 66}, // the centre of the first pile
  last: 666, // x of the last pile in a full row
  down: 134, // from one row to the next
  /** How many piles stand beside each other. With fewer paints they stand further apart. */
  columns: {least: 5, most: 7},
};
/** Liquid white takes one of the places. */
export const MOST_PAINTS = PALETTE.columns.most * PALETTE.rows.length - 1;

export interface PaintSet {
  name: string;
  paints: readonly PaintKey[];
}
/** Ready-made palettes, in the order of the list: general ones first, then subjects, then styles. */
export const PAINT_SETS: (PaintSet & {note: string})[] = [
  {name: 'Starter palette', note: 'The thirteen paints that the studio begins with.', paints: PALETTE.standard},
  {
    name: 'Three primaries',
    note: 'A yellow, a red, a blue and white. All other colours are mixed.',
    paints: ['white', 'cad', 'qrose', 'ultra'],
  },
  {
    name: 'Warm and cool primaries',
    note: 'A warm and a cool one of each primary colour, for clean mixes.',
    paints: ['white', 'hansa', 'cad', 'cadrl', 'qrose', 'pblue', 'ultra'],
  },
  {
    name: 'Portrait',
    note: 'Earth colours, soft reds and muted greens for skin.',
    paints: ['white', 'naples', 'ochre', 'cadrl', 'crimson', 'venetian', 'bsienna', 'terre', 'viridian', 'cobalt', 'rumber', 'ivory'],
  },
  {
    name: 'Flowers',
    note: 'Bright pinks, violets, yellows and greens.',
    paints: [
      'white',
      'lemon',
      'cad',
      'cado',
      'cadrl',
      'qrose',
      'magenta',
      'lightgreen',
      'sap',
      'cobalt',
      'ultra',
      'cobviolet',
      'dioxazine',
    ],
  },
  {
    name: 'Seascape',
    note: 'Blues and turquoises for water, with earths for sand and rocks.',
    paints: ['white', 'naples', 'ochre', 'bsienna', 'viridian', 'cobteal', 'pturq', 'cerulean', 'cobalt', 'ultra', 'umber', 'payne'],
  },
  {
    name: 'Forest',
    note: 'Yellow greens to blue greens, with browns for trunks and paths.',
    paints: [
      'white',
      'hansa',
      'cad',
      'ochre',
      'bsienna',
      'greengold',
      'olive',
      'terre',
      'chromium',
      'sap',
      'viridian',
      'cerulean',
      'umber',
    ],
  },
  {
    name: 'Sunset',
    note: 'Yellows to violets for the sky, with a dark blue and a brown for the land.',
    paints: ['white', 'lemon', 'cad', 'cadyd', 'cado', 'pyrorange', 'qrose', 'magenta', 'cobalt', 'ultra', 'dioxazine', 'umber'],
  },
  {
    name: 'Autumn',
    note: 'Yellows, oranges and earth colours for leaves, with a blue for the sky.',
    paints: ['white', 'cad', 'cadyd', 'indian', 'ochre', 'cado', 'cadrl', 'tred', 'bsienna', 'olive', 'sap', 'cobalt', 'vandyke'],
  },
  {
    name: 'Winter',
    note: 'Cool blues, violets and greys for snow and shadows.',
    paints: ['white', 'naples', 'qrose', 'bsienna', 'cerulean', 'cobalt', 'ultra', 'ultraviolet', 'umber', 'ngrey', 'payne'],
  },
  {
    name: 'Night',
    note: 'Dark blues and violets, with two yellows for light.',
    paints: ['white', 'cadyd', 'naples', 'bsienna', 'pblue', 'indanthrone', 'prus', 'dioxazine', 'umber', 'payne', 'ivory'],
  },
  {
    name: 'Earth colours',
    note: 'Natural and iron oxide pigments, for quiet, warm paintings.',
    paints: ['white', 'unbleached', 'ochre', 'rsienna', 'venetian', 'indianred', 'bsienna', 'terre', 'rumber', 'umber', 'ivory'],
  },
  {
    name: 'Zorn palette',
    note: 'Four colours named after the painter Anders Zorn, for portraits and muted scenes.',
    paints: ['white', 'ochre', 'cadrl', 'ivory'],
  },
  {
    name: 'Impressionist',
    note: 'Bright colours without black, close to those of the French Impressionists.',
    paints: ['white', 'lemon', 'cad', 'cadrl', 'crimson', 'chromium', 'viridian', 'cerulean', 'cobalt', 'ultra', 'cobviolet'],
  },
];
