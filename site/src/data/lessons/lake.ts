import type {Mix} from '../paints.ts';
import {CLEAN, COAT, DARK_TREE, SIGNATURE_FIX, type Lesson, type Point} from './common.ts';

/* The skyline of the mountain, left to right. */
export const RIDGE: Point[] = [
  [150, 520],
  [235, 440],
  [300, 405],
  [372, 300],
  [430, 335],
  [520, 205],
  [575, 262],
  [622, 250],
  [700, 350],
  [752, 330],
  [840, 430],
  [930, 480],
  [1010, 530],
];

const DARK_MOUNTAIN: Mix = {prus: 2, black: 2, vandyke: 1, crimson: 1};

export const lake: Lesson = {
  id: 'lake',
  name: 'Mountain lake',
  image: 'images/lake.jpg',
  alsoTools: ['k10'], // named in a remedy, but in no kit
  steps: [
    COAT,
    {
      id: 'sky',
      title: 'Sky and water base',
      brief: 'Crisscross strokes from the top edge to the middle, without reloading. Then the water.',
      fix: [
        [
          'The sky is dark all the way down.',
          'Too much blue, and blending does not remove it. Lift it off with a clean No. 10 knife, washing the knife often. Then blend liquid white over the area.',
        ],
        [
          'Hard stripes are left.',
          'Blend with a clean brush in crisscross strokes first, then long horizontal strokes with little pressure.',
        ],
        ['The water stays white.', 'The brush is empty after the sky. Reload it with blue.'],
      ],
      kits: [
        {tool: 'two', mix: {pblue: 1}, amount: 0.2, does: 'Blue for sky and water', hold: {part: 'full', press: [0.4, 0.6]}},
        {tool: 'two', mix: CLEAN, does: 'Clean brush for blending', hold: {part: 'full', press: [0.3, 0.45]}},
      ],
      actions: [
        'Blue brush: paint overlapping rows of crisscross strokes from the top edge to just above the middle of the canvas. Do not reload. The rows get lighter as the brush runs out of blue.',
        'Reload. Start the water a little more than two thirds of the way down. Paint level strokes from the left edge to about one third of the width, then the same from the right edge. Overlap the rows down to the bottom edge. Reload halfway.',
        'Clean brush: blend the sky with crisscross strokes, then wash the brush. Blend the sky again with long, light strokes from edge to edge.',
        'Wash the brush. Blend the water in the same way.',
      ],
      check: 'The sky is darkest at the top and almost white above the water. No hard edges are left in the sky.',
      why: 'The gradient uses one colour. It gets lighter because the brush runs out of blue.',
      real: 'Tap the bristles into the paint instead of wiping them across it. This loads the brush evenly.',
      guide: [
        {
          motion: 'zigzag',
          along: [
            [40, 60],
            [1160, 60],
          ],
        },
        {
          motion: 'zigzag',
          along: [
            [40, 170],
            [1160, 170],
          ],
        },
        {
          motion: 'zigzag',
          along: [
            [40, 280],
            [1160, 280],
          ],
        },
        {
          motion: 'zigzag',
          along: [
            [40, 390],
            [1160, 390],
          ],
        },
        [
          [40, 650],
          [400, 650],
        ],
        [
          [1160, 650],
          [800, 650],
        ],
        [
          [40, 750],
          [400, 750],
        ],
        [
          [1160, 750],
          [800, 750],
        ],
        [
          [40, 850],
          [400, 850],
        ],
        [
          [1160, 850],
          [800, 850],
        ],
      ],
    },
    {
      id: 'clouds',
      title: 'Clouds',
      brief: 'Tap with one corner of the fan brush to fill each cloud. Blend only the bottom edge.',
      fix: [
        ['The cloud is a faint grey smear.', 'The brush has picked up blue. Wash it, load white again and paint each place once.'],
        ['The top edge is gone.', 'It was blended too. Add white to the top again, and keep the clean brush below it.'],
        ['The cloud looks like a band.', 'The strokes were too long. Turn small circles in one place, then move on.'],
      ],
      kits: [
        {tool: 'fan', mix: {white: 1}, amount: 1, does: 'White for cloud tops', hold: {part: 'corner', press: [0.5, 0.75]}},
        {tool: 'two', mix: CLEAN, does: 'Clean brush for the cloud base', hold: {part: 'corner', press: [0.35, 0.5]}},
      ],
      actions: [
        'Paint three clouds in the upper third: one on the left, one on the right, and a smaller one higher up, right of the centre.',
        'Fan brush, corner: tap close together to fill each cloud, high in the middle and low at the sides. Reload after every 15 taps. Then make small circles along the top edge.',
        'Clean 2-inch brush, corner: make small circles along the bottom edge only. Wash the brush before each cloud.',
        'Finish with a few upward strokes from the bottom edge, at the lowest pressure.',
      ],
      check: 'Each cloud is solid white with a clear top edge, and its bottom edge fades into the sky.',
      why: 'A sharp top edge and a blended bottom edge make the cloud look three-dimensional.',
      real: 'Use only the tips of the bristles for the last upward strokes.',
      guide: [
        {
          motion: 'fill',
          top: [
            [140, 225],
            [185, 180],
            [285, 145],
            [385, 180],
            [430, 225],
          ],
          bottom: 235,
        },
        {
          motion: 'fill',
          top: [
            [815, 195],
            [855, 155],
            [950, 122],
            [1045, 155],
            [1085, 195],
          ],
          bottom: 205,
        },
        {
          motion: 'fill',
          top: [
            [610, 120],
            [640, 98],
            [690, 82],
            [740, 98],
            [770, 120],
          ],
          bottom: 125,
        },
      ],
    },
    {
      id: 'mountain',
      title: 'Mountain shape',
      brief: 'Press the knife along the outline, then pull the paint down with a clean brush.',
      fix: [
        ['The outline is ragged.', 'Load the knife again. The blade must be covered along its whole edge.'],
        [
          'The base is as dark as the top.',
          'There is too much paint. Lift some off with a clean knife, wash the brush, and pull down again.',
        ],
        ['The slopes look flat.', 'Pull along the angle of each slope, not straight down.'],
      ],
      kits: [
        {tool: 'k5', mix: DARK_MOUNTAIN, amount: 1, does: 'Dark mix for the mountain', hold: {part: ['corner', 'full'], press: [0.8, 1]}},
        {tool: 'two', mix: CLEAN, does: 'Clean brush to pull paint down', hold: {part: 'full', press: [0.45, 0.6]}},
      ],
      actions: [
        'Knife, corner: follow the guide line with short downward strokes, side by side without gaps. Turn the blade to match each slope. Reload after every three strokes.',
        'Knife, full: fill the area below the outline with longer downward strokes. Leave the lowest part unpainted. If the paint is thick, scrape some off with the clean knife.',
        'Clean 2-inch brush: pull the paint down from the dark area to just above the water. Lean the strokes outward on both sides. Overlap them across the whole mountain.',
      ],
      check: 'The upper part is solid dark, the outline is sharp, and the base is lighter.',
      why: 'The brush mixes the dark paint into the liquid white as it moves, so the base of the mountain gets lighter without a new colour.',
      real: 'Flatten the paint on the palette and cut across it with the knife. This leaves a small roll of paint on the edge.',
      guide: [
        {motion: 'outline', along: RIDGE},
        [
          [300, 470],
          [269, 588],
        ],
        [
          [420, 450],
          [404, 588],
        ],
        [
          [540, 440],
          [540, 588],
        ],
        [
          [680, 450],
          [698, 588],
        ],
        [
          [820, 480],
          [856, 588],
        ],
      ],
    },
    {
      id: 'snow',
      title: 'Snow',
      brief: 'Many short strokes down each slope with very little pressure. Leave dark gaps.',
      fix: [
        ['The snow is solid white.', 'Use less pressure, and do not paint over the same place twice.'],
        [
          'The snow turns grey.',
          'The knife has picked up dark paint. Wash it and load white again. If it still happens, the mountain paint is too thick: scrape it first.',
        ],
        ['No paint comes off.', 'Load the knife again after every two or three strokes.'],
      ],
      kits: [
        {tool: 'k5', mix: {white: 1}, amount: 1, does: 'White for the lit side', hold: {part: 'full', press: [0.2, 0.4], angle: 45}},
        {
          tool: 'k5',
          mix: {white: 12, pblue: 1, black: 0.5},
          amount: 1,
          does: 'Blue-grey for the shadow side',
          hold: {part: 'full', press: [0.2, 0.4], angle: -45},
        },
      ],
      actions: [
        'The light comes from the right. White, angle 45°: start just below a peak and pull short strokes down to the right, with very low pressure. Place many strokes next to and below each other, so that they cover the upper part of the slope, not only its edge.',
        'Make the strokes 1 to 2 inches long, the longest on the highest peak. Reload after every three strokes.',
        'Blue-grey, angle -45°: do the same down the left-hand slope of each peak.',
      ],
      check: 'The upper slopes have broken white and blue-grey paint, with dark gaps. The lower half is still dark.',
      why: 'The gaps show the dark rock below. If the snow is solid white, use less pressure.',
      real: 'Hold the knife nearly flat, at the end of the handle. The weight of the knife is enough pressure.',
      guide: [
        [
          [525, 225],
          [565, 310],
        ],
        [
          [550, 265],
          [595, 360],
        ],
        [
          [590, 300],
          [635, 390],
        ],
        [
          [380, 315],
          [408, 372],
        ],
        [
          [405, 340],
          [433, 397],
        ],
        [
          [630, 262],
          [660, 325],
        ],
        [
          [660, 300],
          [690, 363],
        ],
        [
          [760, 342],
          [788, 399],
        ],
        [
          [785, 372],
          [813, 429],
        ],
        [
          [510, 230],
          [472, 310],
        ],
        [
          [485, 275],
          [447, 355],
        ],
        [
          [362, 320],
          [335, 375],
        ],
        [
          [612, 268],
          [585, 325],
        ],
        [
          [742, 342],
          [715, 397],
        ],
      ],
    },
    {
      id: 'mist',
      title: 'Mist',
      brief: 'Tap white along the base, then tap it soft with a clean brush.',
      fix: [
        ['The whole mountain turns pale.', 'Keep to the lower third, and use less white.'],
        ['Lines are left.', 'The brush was dragged. Tap over the lines with a clean brush, straight down and up.'],
      ],
      kits: [
        {tool: 'two', mix: {white: 1}, amount: 1.2, does: 'White for the mist', hold: {part: 'full', press: [0.3, 0.6]}},
        {tool: 'two', mix: CLEAN, does: 'Clean brush to soften the mist', hold: {part: 'full', press: [0.4, 0.6]}},
      ],
      actions: [
        'White: tap four rows across the lower third of the mountain, starting at the base. Keep the taps close together, about a quarter of an inch apart. Each row overlaps the one below and gets less pressure. Reload for each row.',
        'Clean brush: tap over the same area from the base up, and a little above it. Turn the brush between taps. Do not drag it.',
      ],
      check: 'The lower third is pale and soft, and fades into the dark mountain above. The snow has not changed.',
      why: 'Mist separates the mountain from the trees you add next, which makes the mountain look farther away.',
      real: 'Wipe the brush on a towel often, so you do not spread the mountain colour. In the studio, Wash does the same.',
      guide: [
        {
          motion: 'fill',
          top: [
            [230, 496],
            [940, 496],
          ],
          bottom: 570,
        },
      ],
    },
    {
      id: 'distantTrees',
      title: 'Distant trees and water',
      brief: 'Tap a solid row of trees. Pull straight down, then brush lightly across.',
      fix: [
        ['The trees look close.', 'They are too dark. Mix in more white.'],
        ['The reflection is a smear.', 'Pull straight down first. Brush across once, with very little pressure.'],
        ['The water line slopes.', 'Set the angle to 0 and move the knife straight across.'],
      ],
      kits: [
        {
          tool: 'one',
          mix: {white: 12, sap: 3, prus: 1, black: 0.5},
          amount: 0.8,
          does: 'Grey-green for distant trees',
          hold: {part: 'corner', press: [0.45, 0.65], angle: 90},
        },
        {tool: 'two', mix: CLEAN, does: 'Clean brush for reflections', hold: {part: 'full', press: [0.45, 0.6]}},
        {
          tool: 'k5',
          mix: {liquid: 1},
          amount: 0.8,
          thin: 0.8,
          does: 'Liquid white for the water line',
          hold: {part: 'full', press: [0.7, 0.9], angle: 0},
        },
      ],
      actions: [
        '1-inch brush, corner: tap a solid row of trees along the top of the water, from edge to edge. Stack the taps. Make the row about half an inch high in the middle and 1.5 inches at the sides. Reload after every seven columns.',
        'Clean 2-inch brush: pull the bottom of the trees straight down, 1 inch in the middle and up to 3 inches at the sides.',
        'Wash the brush. Set the pressure to the minimum and brush across the water from edge to edge, once per row.',
        'Knife, angle 0°: draw one level line where the trees meet the water. Reload for each part of the line.',
      ],
      check: 'No gaps show in the row of trees, and a pale green reflection lies below it.',
      why: 'Pull down first, then brush across. In the other order, the paint smears and does not look like a reflection.',
      real: 'Measure the water line against the edge of the canvas. It must be level.',
      guide: [
        {
          motion: 'fill',
          top: [
            [10, 520],
            [200, 548],
            [400, 568],
            [610, 574],
            [820, 568],
            [1000, 548],
            [1190, 520],
          ],
          bottom: 602,
        },
        [
          [60, 620],
          [60, 740],
        ],
        [
          [330, 620],
          [330, 695],
        ],
        [
          [610, 620],
          [610, 652],
        ],
        [
          [890, 620],
          [890, 695],
        ],
        [
          [1140, 620],
          [1140, 740],
        ],
      ],
    },
    {
      id: 'evergreens',
      title: 'Evergreen trees',
      brief: 'Draw the trunk. Then tap overlapping rows from the top, wider as you go down.',
      fix: [
        ['The tree is a solid triangle.', 'Make some rows shorter than others, so that the background shows at the sides.'],
        ['The two sides are the same.', 'Vary the length of the branches from row to row.'],
        ['The highlights turn dark green.', 'Use less pressure, and load the brush again more often.'],
      ],
      kits: [
        {tool: 'fan', mix: DARK_TREE, amount: 0.3, does: 'Dark mix for trunks', hold: {part: 'edge', press: [0.15, 0.3], angle: 90}},
        {
          tool: 'fan',
          mix: DARK_TREE,
          amount: 1,
          does: 'Dark mix for branches',
          hold: {part: ['corner', 'full'], press: [0.3, 0.6], angle: 0},
        },
        {
          tool: 'fan',
          mix: {sap: 3, cad: 2, ochre: 1},
          amount: 0.5,
          thin: 0.3,
          does: 'Yellow-green for lit branches',
          hold: {part: 'corner', press: [0.1, 0.25]},
        },
      ],
      actions: [
        'Paint three trees on the right and three on the left. Vary their heights.',
        'Trunk: set the fan brush to Edge, angle 90°, low pressure. Draw one thin vertical line.',
        'Branches: change to Corner and angle 0°. Start with one tap at the top. Tap each new row so close that it overlaps the row above, and a little wider.',
        'When the tree is wider than the brush, change to Full. Reload after every four rows.',
        'Yellow-green, corner, lowest pressure: tap only the right-hand branch tips.',
      ],
      check: 'Each tree is dense and dark with an uneven outline. The trunk hardly shows.',
      why: 'Pressing bends the bristles down, which gives the branches their shape. Leave some dark paint visible, or the tree looks flat.',
      real: 'Load both sides of the fan brush. Turn it over when one side runs out of paint.',
      guide: [
        {motion: 'tree', top: [925, 425], bottom: 735, width: 112},
        {motion: 'tree', top: [1052, 300], bottom: 770, width: 168},
        {motion: 'tree', top: [1160, 390], bottom: 780, width: 140},
        {motion: 'tree', top: [95, 405], bottom: 740, width: 124},
        {motion: 'tree', top: [14, 330], bottom: 760, width: 132},
        {motion: 'tree', top: [190, 520], bottom: 730, width: 76},
      ],
    },
    {
      id: 'bushes',
      title: 'Bushes and near shore',
      brief: 'Fill both corners with the dark mix. Then tap highlights on one bush at a time.',
      fix: [
        [
          'The highlights sink into the dark paint.',
          'The paint is too thick. Thin it, in the studio with liquid white, and use less pressure.',
        ],
        ['All bushes run together.', 'Leave a dark gap between them, and highlight only the top and one side.'],
      ],
      kits: [
        {tool: 'round', mix: DARK_TREE, amount: 1, does: 'Dark mix for the first layer', hold: {part: 'full', press: [0.75, 0.95]}},
        {
          tool: 'round',
          mix: {cad: 3, sap: 2},
          amount: 0.7,
          thin: 0.5,
          does: 'Yellow-green highlights',
          hold: {part: 'full', press: [0.25, 0.4]},
        },
        {
          tool: 'round',
          mix: {ochre: 2, indian: 1, red: 0.5},
          amount: 0.6,
          thin: 0.5,
          does: 'Orange-brown highlights',
          hold: {part: 'full', press: [0.25, 0.4]},
        },
        {
          tool: 'k5',
          mix: {liquid: 1},
          amount: 0.7,
          thin: 0.8,
          does: 'Liquid white for the shoreline',
          hold: {part: 'full', press: [0.6, 0.8], angle: 0},
        },
      ],
      actions: [
        'Dark mix: fill both bottom corners completely, from the top of the guide marks down to the bottom edge. Leave the middle open for the water. Reload after every 12 taps.',
        'Yellow-green: tap the top and one side of one bush, about 10 taps. Leave a dark gap, then start the next bush. Paint about five on each side, starting with the farthest.',
        'Use orange-brown for one bush on each side.',
        'Knife, angle 0°: add two short, level lines per side where the bushes meet the water.',
      ],
      check: 'Separate bushes are visible, with dark paint between them.',
      why: 'Thin paint sticks to thick paint. If a highlight mixes into the dark layer, the paint is too thick.',
      real: 'Give each bush its own outline. Evenly spaced taps look like a pattern.',
      guide: [
        {
          motion: 'fill',
          top: [
            [0, 740],
            [60, 735],
            [210, 760],
            [340, 825],
            [420, 880],
          ],
          bottom: 890,
        },
        {
          motion: 'fill',
          top: [
            [790, 880],
            [870, 830],
            [990, 765],
            [1130, 742],
            [1200, 745],
          ],
          bottom: 890,
        },
        [
          [338, 806],
          [420, 812],
        ],
        [
          [438, 872],
          [520, 874],
        ],
        [
          [770, 868],
          [840, 866],
        ],
        [
          [846, 812],
          [905, 808],
        ],
      ],
    },
    {
      id: 'signature',
      title: 'Signature',
      brief: 'Sign in the bottom left corner.',
      fix: SIGNATURE_FIX,
      kits: [{tool: 'liner', mix: {red: 1}, amount: 1, thin: 0.9, does: 'Thinned red'}],
      actions: ['The paint for this step is already thinned. Sign in the bottom left corner with the script liner.'],
      why: 'Thinned paint flows off the liner and stays on top of the wet paint below.',
      real: 'Thin bright red with paint thinner until it flows like ink. If the line skips, add more thinner.',
      guide: [
        [
          [50, 862],
          [230, 862],
        ],
      ],
    },
  ],
};
