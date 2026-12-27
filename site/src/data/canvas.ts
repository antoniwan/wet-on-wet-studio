/* The canvas, its sizes, and the ways to begin one. */
import type {Mix} from './paints.ts';

const WHITE = '#f4f2ec',
  BLACK = '#141317',
  BROWN = '#a67c57', // the toned canvases have a middle value
  GREY = '#918f8a';

/** The canvas that the lessons are drawn for. Paintings saved without a size have this one, so it must not change. */
export const CANVAS = {
  width: 1200, // px
  height: 900,
  inch: 50, // px on the canvas that stand for one inch, so this canvas is 24 by 18 inches
  ground: WHITE,
  weave: 0.05, // how strongly the cloth shows through
  density: 2, // pixels of paint per px, across and down: lessons, tools and sizes are in px
};

export interface Size {
  width: number; // px
  height: number;
}
export type SizeKey = 'standard' | 'upright' | 'wide' | 'square' | 'small';

/** What the start screen offers. A saved painting keeps its own width and height, so this list can change. */
export const SIZES: Record<SizeKey, Size & {label: string}> = {
  standard: {width: CANVAS.width, height: CANVAS.height, label: 'Standard'},
  upright: {width: CANVAS.height, height: CANVAS.width, label: 'Upright'},
  wide: {width: 1200, height: 600, label: 'Wide'},
  square: {width: 900, height: 900, label: 'Square'},
  small: {width: 800, height: 600, label: 'Small'},
};

export interface Start {
  ground: string;
  coat: Mix | null;
  thickness: number;
  label: string;
  note: string;
  says: string;
}
export type StartKey = 'white' | 'black' | 'clear' | 'dry' | 'brown' | 'grey';

/** By key: the colour of the canvas, the wet layer on it, and the words of the start screen. */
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
  brown: {
    ground: BROWN,
    coat: null,
    thickness: 0,
    label: 'Dry brown canvas',
    note: 'Toned canvas, medium value. Light and dark paint both show.',
    says: 'Dry brown canvas',
  },
  grey: {
    ground: GREY,
    coat: null,
    thickness: 0,
    label: 'Dry grey canvas',
    note: 'Toned canvas, medium value. Neutral, for judging colours.',
    says: 'Dry grey canvas',
  },
};
/** How every lesson, and the first canvas of a visit, begins. */
export const LESSON_START: StartKey = 'white';
