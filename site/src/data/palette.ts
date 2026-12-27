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
    ['white', 'cad', 'indian', 'ochre', 'red', 'crimson', 'magenta', 'bsienna', 'sienna'],
    ['sap', 'pgreen', 'cerulean', 'pblue', 'ultra', 'prus', 'umber', 'vandyke', 'black'],
  ] as PaintKey[][],
  /** The third row, always set out. The mediums stand two places apart because their names stand beside them. The rest of
      the space is for mixing. */
  mediums: [MEDIUM, null, IMPASTO] as (MixKey | null)[],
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
  first: {x: 54, y: 66}, // the centre of the first pile
  last: 666, // x of the last pile in a full row
  down: 134, // from one row to the next
  /** How many piles stand beside each other. With fewer paints they stand further apart. */
  columns: {least: 5, most: 7},
};
/** Liquid white takes one of the places. */
export const MOST_PAINTS = PALETTE.columns.most * PALETTE.rows.length - 1;
