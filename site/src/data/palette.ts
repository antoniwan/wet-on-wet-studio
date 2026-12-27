import {LIQUID, MEDIUM, type MixKey} from './paints.ts';

/* The mixing palette: its size, and where the piles of paint stand. */
export const PALETTE = {
  width: 720, // px
  height: 480,
  ground: '#dedcd6',
  weave: 0.012,
  /** Two rows of seven piles at the back, and the clear medium in front of them. The rest of the space is for mixing. */
  rows: [
    ['white', 'cad', 'indian', 'ochre', 'red', 'crimson', 'sienna'],
    [LIQUID, 'sap', 'pgreen', 'pblue', 'prus', 'vandyke', 'black'],
    [MEDIUM],
  ] satisfies MixKey[][],
  first: {x: 54, y: 66}, // the centre of the first pile
  apart: {x: 102, y: 134},
};
