/* The canvas, and the ways to begin one. Saved paintings hold 1200 x 900 px: changing the size makes them unreadable. */
import type {Mix} from './paints.ts';

const WHITE = '#f4f2ec',
  BLACK = '#141317';

export const CANVAS = {
  width: 1200, // px
  height: 900,
  inch: 50, // px on the canvas that stand for one inch, so the canvas is 24 by 18 inches
  ground: WHITE,
  weave: 0.05, // how strongly the cloth shows through
};

export interface Start {
  ground: string;
  coat: Mix | null;
  thickness: number;
  label: string;
  note: string;
  says: string;
}
export type StartKey = 'white' | 'black' | 'clear' | 'dry';

/** By key: the colour of the canvas, the wet layer on it, and the words of the New canvas dialog. */
export const STARTS: Record<StartKey, Start> = {
  white: {
    ground: WHITE,
    coat: {liquid: 1},
    thickness: 0.2,
    label: 'Liquid white',
    note: 'Wet surface. Colours blend and get lighter.',
    says: 'Liquid white applied',
  },
  black: {
    ground: BLACK,
    coat: {black: 1},
    thickness: 0.06,
    label: 'Black canvas, liquid clear',
    note: 'Wet surface for night scenes.',
    says: 'Black canvas, liquid clear applied',
  },
  clear: {
    ground: WHITE,
    coat: {liquid: 1},
    thickness: 0.06,
    label: 'White canvas, liquid clear',
    note: 'Thin wet surface. Colours blend.',
    says: 'White canvas, liquid clear applied',
  },
  dry: {
    ground: WHITE,
    coat: null,
    thickness: 0,
    label: 'Dry white canvas',
    note: 'Paint does not blend until the canvas is wet.',
    says: 'Dry canvas',
  },
};
/** How every lesson, and the first canvas of a visit, begins. */
export const LESSON_START: StartKey = 'white';
