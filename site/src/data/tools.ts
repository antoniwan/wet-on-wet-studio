export interface Tool {
  name: string;
  width: number;
  depth: number;
  bristles: number;
  radius: number;
  deposit: number;
  pickup: number;
  smear: number;
  run: number;
  carry: number;
  spacing: number;
  sway: number;
  follow: boolean;
  shape: 'flat' | 'oval' | 'fan' | 'knife' | 'sponge' | 'cloth' | 'stick';
  clumps: number;
  tip: 'even' | 'slanted' | 'pointed';
  dabHits: number;
}

/* Brushes, knives, the sponge and the rag, drawn to scale: a 24 by 18 inch canvas is 1200 by 900, so an inch is 50 px.
   Tune these before touching the maths in engine/brush.ts. Their order here does not matter: TOOL_GROUPS has it.
     width, depth   size of the bristle block, px        bristles   how many
     radius         size of one bristle's mark, px       spacing    px between contacts
     deposit        thickness laid per pass at full load. 0: the tool holds no paint
     pickup         share of wet paint lifted per pass
     smear          share of colour dragged per pass
     run            px a full load lasts                 carry      px colour is dragged
     sway           px that soft bristles bend aside at each contact, at random
     shape          flat, oval, fan, knife, sponge or cloth: how the bristles are placed. A sponge has raised parts instead,
                    and a cloth has folds.
                    A stick has none and needs no paint: it leaves CHARCOAL, so only its width, depth, spacing and follow count
     clumps         bunches of bristles in half the width, or 0 when they are spread evenly
     tip            which bristles touch first: even is any of them, slanted the ones at the long corner, pointed the
                    ones in the middle. A light touch with the last two makes a narrow mark, and a firm one a wide mark
     follow         turns with the hand                  dabHits    share of bristles that land in a tap */
const STARTER = {
  two: {
    name: '2-inch background',
    width: 100,
    depth: 20,
    bristles: 300,
    radius: 2.6,
    deposit: 0.34,
    pickup: 0.1,
    smear: 0.86,
    run: 950,
    carry: 62,
    spacing: 4,
    sway: 0,
    follow: true,
    shape: 'flat',
    clumps: 0,
    tip: 'even',
    dabHits: 0.5,
  },
  one: {
    name: '1-inch landscape',
    width: 50,
    depth: 15,
    bristles: 130,
    radius: 2.3,
    deposit: 0.42,
    pickup: 0.1,
    smear: 0.7,
    run: 700,
    carry: 50,
    spacing: 3,
    sway: 0,
    follow: true,
    shape: 'flat',
    clumps: 0,
    tip: 'even',
    dabHits: 0.5,
  },
  round: {
    name: '1-inch round',
    width: 54,
    depth: 46,
    bristles: 150,
    radius: 2.2,
    deposit: 0.45,
    pickup: 0.08,
    smear: 0.35,
    run: 520,
    carry: 22,
    spacing: 2,
    sway: 0,
    follow: false,
    shape: 'oval',
    clumps: 0,
    tip: 'even',
    dabHits: 0.34,
  },
  fan: {
    name: 'No. 6 fan',
    width: 84,
    depth: 8,
    bristles: 110,
    radius: 1.7,
    deposit: 0.5,
    pickup: 0.08,
    smear: 0.35,
    run: 520,
    carry: 24,
    spacing: 2,
    sway: 0,
    follow: false,
    shape: 'fan',
    clumps: 13,
    tip: 'even',
    dabHits: 0.7,
  },
  fil: {
    name: 'No. 6 filbert',
    width: 24,
    depth: 11,
    bristles: 60,
    radius: 1.8,
    deposit: 0.55,
    pickup: 0.08,
    smear: 0.35,
    run: 420,
    carry: 20,
    spacing: 2,
    sway: 0,
    follow: true,
    shape: 'oval',
    clumps: 0,
    tip: 'even',
    dabHits: 0.8,
  },
  liner: {
    name: 'No. 2 script liner',
    width: 4,
    depth: 4,
    bristles: 9,
    radius: 1.5,
    deposit: 0.7,
    pickup: 0.03,
    smear: 0.06,
    run: 700,
    carry: 8,
    spacing: 2,
    sway: 0,
    follow: false,
    shape: 'oval',
    clumps: 0,
    tip: 'even',
    dabHits: 1,
  },
  k10: {
    name: 'No. 10 knife',
    width: 100,
    depth: 2,
    bristles: 110,
    radius: 1.3,
    deposit: 0.75,
    pickup: 0.85,
    smear: 0.1,
    run: 420,
    carry: 14,
    spacing: 2,
    sway: 0,
    follow: true,
    shape: 'knife',
    clumps: 0,
    tip: 'even',
    dabHits: 1,
  },
  k5: {
    name: 'No. 5 knife',
    width: 46,
    depth: 2,
    bristles: 52,
    radius: 1.3,
    deposit: 0.75,
    pickup: 0.85,
    smear: 0.1,
    run: 320,
    carry: 14,
    spacing: 2,
    sway: 0,
    follow: true,
    shape: 'knife',
    clumps: 0,
    tip: 'even',
    dabHits: 1,
  },
  sponge: {
    name: 'Natural sponge',
    width: 92,
    depth: 74,
    bristles: 1000,
    radius: 0.9,
    deposit: 0.5,
    pickup: 0.3,
    smear: 0.3,
    run: 1000,
    carry: 20,
    spacing: 3,
    sway: 0,
    follow: false,
    shape: 'sponge',
    clumps: 0,
    tip: 'even',
    dabHits: 1,
  },
  rag: {
    name: 'Cotton rag',
    width: 70,
    depth: 52,
    bristles: 240,
    radius: 3.4,
    deposit: 0,
    pickup: 0.96,
    smear: 0.25,
    run: 0,
    carry: 10,
    spacing: 3,
    sway: 0,
    follow: false,
    shape: 'cloth',
    clumps: 0,
    tip: 'even',
    dabHits: 1,
  },
  blend: {
    name: 'Soft blender',
    width: 80,
    depth: 56,
    bristles: 200,
    radius: 6,
    deposit: 0.12,
    pickup: 0.02,
    smear: 0.55,
    run: 500,
    carry: 3,
    spacing: 3,
    sway: 8,
    follow: false,
    shape: 'oval',
    clumps: 0,
    tip: 'even',
    dabHits: 1,
  },
  bflat: {
    name: 'No. 10 bristle flat',
    width: 40,
    depth: 9,
    bristles: 64,
    radius: 1.3,
    deposit: 1.1,
    pickup: 0.14,
    smear: 0.4,
    run: 420,
    carry: 26,
    spacing: 2,
    sway: 0,
    follow: true,
    shape: 'flat',
    clumps: 6,
    tip: 'even',
    dabHits: 0.85,
  },
  angled: {
    name: '5/8-inch angled',
    width: 31,
    depth: 5,
    bristles: 110,
    radius: 1.2,
    deposit: 0.55,
    pickup: 0.05,
    smear: 0.22,
    run: 480,
    carry: 14,
    spacing: 2,
    sway: 0,
    follow: true,
    shape: 'flat',
    clumps: 0,
    tip: 'slanted',
    dabHits: 1,
  },
  rigger: {
    name: 'No. 4 rigger',
    width: 9,
    depth: 9,
    bristles: 60,
    radius: 0.9,
    deposit: 0.7,
    pickup: 0.03,
    smear: 0.06,
    run: 1800,
    carry: 8,
    spacing: 1.5,
    sway: 0,
    follow: false,
    shape: 'oval',
    clumps: 0,
    tip: 'pointed',
    dabHits: 1,
  },
  charcoal: {
    name: 'Charcoal',
    width: 60,
    depth: 7,
    bristles: 150,
    radius: 1.2,
    deposit: 0.1,
    pickup: 0,
    smear: 0,
    run: 1000,
    carry: 1,
    spacing: 1.5,
    sway: 0,
    follow: true,
    shape: 'stick',
    clumps: 0,
    tip: 'even',
    dabHits: 1,
  },
} satisfies Record<string, Tool>;

/* More sizes of the tools above. Each one is the same tool with other measures: a narrower brush has fewer bristles,
   holds less paint and drags it less far. */
const {two, blend, fan, round, bflat, angled, fil, liner, k10, k5, sponge} = STARTER;
const SIZES = {
  mid: {...two, name: '1 1/2-inch background', width: 75, depth: 18, bristles: 215, run: 820, carry: 56},
  blends: {...blend, name: '1-inch blender', width: 50, depth: 36, bristles: 110, radius: 4.6, run: 380, sway: 5},
  fan3: {...fan, name: 'No. 3 fan', width: 50, depth: 6, bristles: 66, run: 400, carry: 18, clumps: 8},
  roundh: {...round, name: '1/2-inch round', width: 27, depth: 23, bristles: 56, radius: 1.9, run: 380, carry: 16},
  fil10: {...fil, name: 'No. 10 filbert', width: 40, depth: 16, bristles: 115, run: 520, carry: 26},
  fil2: {...fil, name: 'No. 2 filbert', width: 12, depth: 7, bristles: 26, radius: 1.4, run: 300, carry: 12},
  bflat6: {...bflat, name: 'No. 6 bristle flat', width: 25, depth: 7, bristles: 40, run: 340, carry: 20, clumps: 4},
  bflat2: {...bflat, name: 'No. 2 bristle flat', width: 11, depth: 5, bristles: 18, radius: 1.2, run: 260, carry: 12, clumps: 2},
  angleds: {...angled, name: '1/4-inch angled', width: 13, depth: 4, bristles: 48, radius: 1.1, run: 360, carry: 9},
  point: {
    ...angled,
    name: 'No. 8 pointed round',
    width: 17,
    depth: 17,
    bristles: 110,
    run: 620,
    follow: false,
    shape: 'oval',
    tip: 'pointed',
  },
  liner6: {...liner, name: 'No. 6 script liner', width: 8, depth: 8, bristles: 22, run: 900},
  k7: {...k10, name: 'No. 7 knife', width: 70, bristles: 78, run: 370},
  k2: {...k5, name: 'No. 2 knife', width: 22, bristles: 26, run: 240, carry: 10},
  sponges: {...sponge, name: 'Small sponge', width: 50, depth: 42, bristles: 320, run: 600},
} satisfies Record<string, Tool>;
const ALL = {...STARTER, ...SIZES};

/** The end of a brush handle, for scratching. It is `width` px wide, and `grows` more for every px of the brush. */
export const HANDLE = {width: 3.4, grows: 0.045, spacing: 1};

export type ToolId = keyof typeof ALL;
export const TOOLS: Record<ToolId, Tool> = ALL;

/** The order of the tools in every list: group by group, and from wide to narrow in each group. Each group has one
    number key, by its place: see GROUP_KEYS in keys.ts. A new tool gets its place here; tests/unit.ts checks it. The
    names of the groups are the headings in the Tools dialog, and screen readers say them in the row. */
export const TOOL_GROUPS: {name: string; tools: ToolId[]}[] = [
  {name: 'Background and blending brushes', tools: ['two', 'blend', 'mid', 'one', 'blends']},
  {
    name: 'Shape brushes',
    tools: ['fan', 'round', 'fan3', 'bflat', 'fil10', 'angled', 'roundh', 'bflat6', 'fil', 'point', 'angleds', 'fil2', 'bflat2'],
  },
  {name: 'Line brushes', tools: ['rigger', 'liner6', 'liner']},
  {name: 'Knives', tools: ['k10', 'k7', 'k5', 'k2']},
  {name: 'Sponges and rag', tools: ['sponge', 'rag', 'sponges']},
  {name: 'Drawing tools', tools: ['charcoal']},
];
/** The same order without the groups. */
export const TOOL_ORDER = TOOL_GROUPS.flatMap(group => group.tools);

/** The tools in the row until the visitor chooses others. The lessons use no others. */
export const STARTER_TOOLS = TOOL_ORDER.filter(id => id in STARTER);
/** This many fit in two lines of the row, with buttons that a finger can press. */
export const MOST_TOOLS = 18;

/** A choice of tools with a name. */
export interface ToolSet {
  name: string;
  tools: readonly ToolId[];
}
/** The ready-made sets, in the order of the Tools dialog. */
export const TOOL_SETS: (ToolSet & {note: string})[] = [
  {name: 'Starter set', note: 'The tools that the studio starts with. The lessons use these.', tools: STARTER_TOOLS},
  {
    name: 'Landscape',
    note: 'Large brushes for skies and water, and tools for trees, rocks and foam.',
    tools: [
      'two',
      'blend',
      'mid',
      'one',
      'fan',
      'round',
      'fan3',
      'roundh',
      'fil',
      'rigger',
      'liner',
      'k10',
      'k5',
      'k2',
      'sponge',
      'rag',
      'sponges',
    ],
  },
  {
    name: 'Portrait',
    note: 'Flats and filberts in several sizes, a small blender, and charcoal for the drawing.',
    tools: ['one', 'blends', 'bflat', 'fil10', 'angled', 'bflat6', 'fil', 'point', 'angleds', 'fil2', 'bflat2', 'liner', 'rag', 'charcoal'],
  },
  {
    name: 'Flowers',
    note: 'Angled and pointed brushes for petals and leaves, and thin ones for stems.',
    tools: ['one', 'blends', 'fil10', 'angled', 'fil', 'point', 'angleds', 'fil2', 'rigger', 'liner6', 'liner', 'k2', 'rag'],
  },
  {
    name: 'Painting knives',
    note: 'All four knives, with a large brush for the background.',
    tools: ['two', 'one', 'k10', 'k7', 'k5', 'k2', 'rag'],
  },
  {
    name: 'Large shapes',
    note: 'Wide tools only, for the first layer of a painting.',
    tools: ['two', 'blend', 'mid', 'one', 'fan', 'round', 'bflat', 'fil10', 'k10', 'k7', 'sponge', 'rag'],
  },
  {
    name: 'Fine detail',
    note: 'The smallest tools, for the last layer of a painting.',
    tools: ['blends', 'fan3', 'point', 'angleds', 'fil2', 'bflat2', 'rigger', 'liner6', 'liner', 'k2'],
  },
];

/** The mark of a stick of charcoal: a thin film in the wet layer, so that brushes smear it and drying fixes it. */
export const CHARCOAL = {
  hex: '#29282a',
  most: 0.16, // thickness of the film at its darkest. Wet paint thicker than this takes no charcoal
};
