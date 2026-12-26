import type {ToolPart} from '../hold.ts';
import type {Mix} from '../paints.ts';
import type {ToolId} from '../tools.ts';

/* What a lesson is made of, and what more than one step shares. */

/** x and y on the canvas, px. */
export type Point = readonly [number, number];

/** How to hold the tool. It is shown, not set for the learner, and should agree with what the demo does. */
export interface Hold {
  /** a list: one after the other, as the actions say */
  part?: ToolPart | readonly ToolPart[];
  /** from, to */
  press?: [number, number];
  /** degrees */
  angle?: number;
}

/** A tool with its paint. */
export interface Kit {
  tool: ToolId;
  mix: Mix | null;
  amount?: number;
  thin?: number;
  does: string;
  hold?: Hold;
}

/** Marks on the canvas that show a motion. A plain list of points is drawn as an arrow. */
export type Guide =
  | Point[]
  | {motion: 'zigzag' | 'outline'; along: Point[]}
  /** an area to fill with taps, between the line `top` and the height `bottom` */
  | {motion: 'fill'; top: Point[]; bottom: number}
  | {motion: 'tree'; top: Point; bottom: number; width: number};

export interface Step {
  /** Joins the step to its demo in lessons/demos/. */
  id: string;
  title: string;
  /** The action in one line. */
  brief: string;
  /** Pairs of what went wrong and what to do. */
  fix: [string, string][];
  /** It lays the wet coat itself, so it has no demo. */
  coat?: boolean;
  kits: Kit[];
  /** What to do, in order. */
  actions: string[];
  /** What the canvas should look like before the next step. */
  check?: string;
  why: string;
  real: string;
  guide: Guide[];
}

/** Saved paintings hold the lesson's id and the step's position, and the pictures in images/steps/ and the demo's random
    numbers go by position too, so add steps at the end or migrate them. */
export interface Lesson {
  id: string;
  name: string;
  image: string;
  /** Tools that a text names but no kit uses. */
  alsoTools?: ToolId[];
  steps: Step[];
}

/** A kit's mix when the brush should be clean. */
export const CLEAN = null;
export const DARK_TREE: Mix = {black: 2, sap: 2, prus: 1};

/** Every painting starts here. */
export const COAT: Step = {
  id: 'coat',
  title: 'Apply liquid white',
  brief: 'Cover the whole canvas with a thin, even layer.',
  fix: [
    ['Later colours turn pale and slide.', 'The layer is too thick. With real paint, wipe some off with a paper towel.'],
    ['The brush drags and catches.', 'A dry spot. Cover it with liquid white before you go on.'],
  ],
  coat: true,
  kits: [],
  actions: [
    'Cover the whole canvas with a thin, even layer of liquid white. Colours you add next will blend with this wet layer on the canvas. In the studio, a new lesson canvas already has it.',
  ],
  why: 'On a dry canvas, paint catches on the weave and does not blend. To compare, start a dry canvas and paint one stroke.',
  real: 'Use a very thin layer. If you touch it, your fingertip should pick up a little white and still show its fingerprint.',
  guide: [],
};

/** Every lesson ends with a signature. */
export const SIGNATURE_FIX: Step['fix'] = [
  ['The line skips.', 'Load the liner again and move more slowly.'],
  ['The line is too thick.', 'Use less pressure.'],
];
