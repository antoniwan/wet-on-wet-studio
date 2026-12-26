import type {Mix} from '../paints.ts';
import {CLEAN, COAT, SIGNATURE_FIX, type Lesson} from './common.ts';

const DEEP: Mix = {white: 3, pblue: 2, pgreen: 2, black: 0.5};

export const wave: Lesson = {
  id: 'wave',
  name: 'Ocean wave',
  image: 'images/wave.jpg',
  steps: [
    COAT,
    {
      id: 'sky',
      title: 'Evening sky',
      brief: 'Yellow above the horizon, then pink, then violet up to the top edge. Blend upward.',
      fix: [
        ['Green patches appear.', 'Blue has reached the yellow. Lift it off with a clean knife and paint pink there.'],
        ['The yellow gets dirty.', 'Wash the brush after every row, and always blend from the yellow upward.'],
      ],
      kits: [
        {
          tool: 'two',
          mix: {white: 16, cad: 1, indian: 0.7},
          amount: 0.6,
          does: 'Pale yellow above the horizon',
          hold: {part: 'full', press: [0.45, 0.6]},
        },
        {
          tool: 'two',
          mix: {white: 16, red: 1, crimson: 0.4},
          amount: 0.5,
          does: 'Pink above the yellow',
          hold: {part: 'full', press: [0.45, 0.6]},
        },
        {
          tool: 'two',
          mix: {white: 10, pblue: 1, crimson: 0.7},
          amount: 0.6,
          does: 'Violet for the upper sky',
          hold: {part: 'full', press: [0.45, 0.65]},
        },
        {tool: 'two', mix: CLEAN, does: 'Clean brush for blending', hold: {part: 'full', press: [0.25, 0.45]}},
      ],
      actions: [
        'Pale yellow: paint two overlapping rows of crisscross strokes a little above the middle of the canvas. Paint from each side to the centre, and reload for each half.',
        'Pink: paint two rows above the yellow in the same way.',
        'Violet: paint three rows above the pink, up to the top edge.',
        'Clean brush: start at the yellow and blend row by row up to the top edge with crisscross strokes. Wash the brush after every row. Then blend once more with long, light strokes.',
      ],
      check: 'The colour changes gradually from yellow to pink to violet. The lower half of the canvas is still white.',
      why: 'Pink lies between yellow and blue. It keeps them apart, so they do not mix to green.',
      real: 'Use a separate dry brush for the yellow, or clean and dry the brush well between colours.',
      guide: [
        {
          motion: 'zigzag',
          along: [
            [40, 340],
            [1160, 340],
          ],
        },
        {
          motion: 'zigzag',
          along: [
            [40, 290],
            [1160, 290],
          ],
        },
        {
          motion: 'zigzag',
          along: [
            [40, 235],
            [1160, 235],
          ],
        },
        {
          motion: 'zigzag',
          along: [
            [40, 185],
            [1160, 185],
          ],
        },
        {
          motion: 'zigzag',
          along: [
            [40, 120],
            [1160, 120],
          ],
        },
        {
          motion: 'zigzag',
          along: [
            [40, 60],
            [1160, 60],
          ],
        },
      ],
    },
    {
      id: 'clouds',
      title: 'Evening clouds',
      brief: 'Violet base first, then lit tops, both with small circles. Soften only the bottom edge.',
      fix: [
        ['The clouds look like strings of beads.', 'Make the circles overlap, and vary their size.'],
        ['The light tops turn violet.', 'The brush picked up the base colour. Wash it and load it again more often.'],
      ],
      kits: [
        {
          tool: 'one',
          mix: {white: 12, crimson: 1, pblue: 1},
          amount: 0.8,
          does: 'Violet for the cloud base',
          hold: {part: 'corner', press: [0.35, 0.55]},
        },
        {
          tool: 'fan',
          mix: {white: 20, indian: 1, red: 0.4},
          amount: 1,
          does: 'Pale yellow for the lit tops',
          hold: {part: 'corner', press: [0.35, 0.55]},
        },
        {tool: 'two', mix: CLEAN, does: 'Clean brush for the bottom edge', hold: {part: 'corner', press: [0.25, 0.45]}},
      ],
      actions: [
        'Paint two large clouds near the top, one on each side, and three small ones lower down.',
        'Violet, corner: fill each cloud with small circles, high in the middle and low at the sides. Reload after every six circles.',
        'Pale yellow, corner: make overlapping circles over the upper part of each cloud. Leave violet at the bottom. Reload after every four circles.',
        'Clean brush, corner: make circles along the bottom edge only. Wash the brush for each cloud.',
      ],
      check: 'Each cloud has a pale yellow top and a soft violet base. The sky shows between the clouds.',
      why: 'The light is low, so it reaches the tops of the clouds and their lower side stays in shadow.',
      real: 'Paint few clouds and vary their size. Smaller clouds near the horizon look farther away.',
      guide: [
        {
          motion: 'fill',
          top: [
            [20, 140],
            [120, 100],
            [230, 75],
            [340, 100],
            [440, 140],
          ],
          bottom: 150,
        },
        {
          motion: 'fill',
          top: [
            [710, 110],
            [820, 75],
            [930, 50],
            [1040, 75],
            [1150, 110],
          ],
          bottom: 120,
        },
        {
          motion: 'fill',
          top: [
            [480, 205],
            [620, 180],
            [760, 205],
          ],
          bottom: 215,
        },
        {
          motion: 'fill',
          top: [
            [0, 240],
            [70, 234],
            [190, 255],
          ],
          bottom: 262,
        },
        {
          motion: 'fill',
          top: [
            [960, 240],
            [1100, 218],
            [1200, 235],
          ],
          bottom: 250,
        },
      ],
    },
    {
      id: 'sea',
      title: 'Distant sea',
      brief: 'Start with one level row for the horizon. Fill down with dark blue-green, then add pale lines.',
      fix: [
        ['The horizon slopes.', 'Measure it from the top edge on both sides. Paint the first row again.'],
        ['The pale lines look like scratches.', 'Use the lowest pressure, and make the lines longer toward the bottom.'],
      ],
      kits: [
        {tool: 'one', mix: DEEP, amount: 0.8, does: 'Dark blue-green for the sea', hold: {part: 'corner', press: [0.4, 0.6], angle: 90}},
        {tool: 'two', mix: CLEAN, does: 'Clean brush for blending', hold: {part: 'full', press: [0.2, 0.35]}},
        {
          tool: 'fan',
          mix: {white: 8, pblue: 1, crimson: 0.3},
          amount: 0.7,
          does: 'Pale blue for small waves',
          hold: {part: 'edge', press: [0.1, 0.25], angle: 0},
        },
      ],
      actions: [
        'Dark blue-green, corner, angle 90°: paint one level row from the left edge past the middle, reload, and meet it from the right edge. Its top edge is the horizon.',
        'Paint more rows below it in the same way, close together, over an area about 4 inches high.',
        'Clean brush: blend the rows below the horizon with long, light strokes. Do not touch the horizon.',
        'Fan brush, Edge, angle 0°: add short, slightly curved lines. Make them short near the horizon and longer below. Reload after every three lines.',
      ],
      check: 'The horizon is level and sharp, and the sea below it is dark with a few pale lines.',
      why: 'The waves look smaller and closer together the farther away they are.',
      real: 'Put a strip of tape along the horizon before the lesson if you need a straight edge, and remove it for this step.',
      guide: [
        [
          [20, 380],
          [640, 380],
        ],
        [
          [1180, 380],
          [560, 380],
        ],
        [
          [20, 440],
          [640, 440],
        ],
        [
          [1180, 440],
          [560, 440],
        ],
        [
          [20, 500],
          [640, 500],
        ],
        [
          [1180, 500],
          [560, 500],
        ],
        [
          [20, 556],
          [640, 556],
        ],
        [
          [1180, 556],
          [560, 556],
        ],
      ],
    },
    {
      id: 'wave',
      title: 'Body of the wave',
      brief: 'Paint the light place under the crest first, then darker colours around it. Follow the curve of the wave.',
      fix: [
        ['The light place is gone.', 'Dark paint was dragged over it. Wash the brush, and paint the light colour again.'],
        ['The wave looks flat.', 'Curve every stroke. Start at the crest and move down and to the left.'],
        ['The colours have hard borders.', 'Blend with a clean brush along the same curves.'],
      ],
      kits: [
        {
          tool: 'one',
          mix: {white: 16, cad: 1.5, pgreen: 0.5},
          amount: 1,
          does: 'Pale green for the light in the water',
          hold: {part: 'full', press: [0.5, 0.7]},
        },
        {
          tool: 'one',
          mix: {white: 8, pgreen: 1, pblue: 0.5, cad: 0.5},
          amount: 1,
          does: 'Middle green around it',
          hold: {part: 'full', press: [0.45, 0.65]},
        },
        {tool: 'one', mix: DEEP, amount: 1, does: 'Dark blue-green for the rest', hold: {part: 'full', press: [0.5, 0.7]}},
        {tool: 'one', mix: CLEAN, does: 'Clean brush for blending', hold: {part: 'full', press: [0.3, 0.5]}},
      ],
      actions: [
        'Pale green: paint curved strokes down from the highest part of the crest. Make them longest in the middle, about 2.5 inches. Reload for every stroke.',
        'Middle green: paint the same curves around and below the pale green, and overlap its edge.',
        'Dark blue-green: cover the rest of the wave from edge to edge, from the crest line down to its foot. Overlap the lower edge of the middle green.',
        'Clean brush: blend from the pale green down along the curves. Wash the brush after every stroke.',
      ],
      check: 'The wave is dark, with a pale green place below its highest point. The strokes curve down to the left.',
      why: 'Near the crest the wave is thin, and light shines through the water. Lower down it is thick and dark.',
      real: 'Mix the pale green clean and light. It gets darker when you blend the other colours into it.',
      guide: [
        {
          motion: 'outline',
          along: [
            [0, 517],
            [120, 500],
            [260, 462],
            [380, 432],
            [480, 424],
            [580, 440],
            [700, 490],
            [850, 540],
            [1000, 562],
            [1200, 569],
          ],
        },
        [
          [400, 436],
          [382, 510],
          [330, 620],
          [300, 690],
        ],
        [
          [490, 430],
          [472, 510],
          [420, 620],
          [390, 690],
        ],
        [
          [580, 446],
          [562, 520],
          [510, 625],
          [480, 692],
        ],
        [
          [200, 486],
          [182, 550],
          [130, 640],
          [100, 692],
        ],
        [
          [760, 515],
          [742, 570],
          [690, 650],
          [660, 694],
        ],
        [
          [960, 560],
          [942, 605],
          [890, 665],
          [860, 696],
        ],
        [
          [1150, 570],
          [1132, 610],
          [1080, 670],
          [1050, 696],
        ],
      ],
    },
    {
      id: 'sand',
      title: 'Beach',
      brief: 'Sand colour at the bottom, pale blue between the sand and the wave. Pull down, then brush across.',
      fix: [
        ['The sand turns green.', 'The brush touched the wave. Wash it, and start below the foot of the wave.'],
        ['The border between water and sand is hard.', 'Pull straight down over it with a clean brush, then brush across once.'],
      ],
      kits: [
        {
          tool: 'two',
          mix: {white: 7, ochre: 1.5, vandyke: 1},
          amount: 0.8,
          does: 'Light brown for the sand',
          hold: {part: 'full', press: [0.5, 0.65]},
        },
        {
          tool: 'two',
          mix: {white: 14, pblue: 1, crimson: 0.4},
          amount: 0.6,
          does: 'Pale blue for shallow water',
          hold: {part: 'full', press: [0.45, 0.6]},
        },
        {tool: 'two', mix: CLEAN, does: 'Clean brush for blending', hold: {part: 'full', press: [0.15, 0.3]}},
      ],
      actions: [
        'Light brown: paint level, overlapping rows over the bottom 2 inches. Paint from each side to the middle, and reload for each half.',
        'Pale blue: paint four level rows between the foot of the wave and the sand, in the same way.',
        'Clean brush, angle 0°: pull straight down over the border between the two colours. Wash the brush after every stroke.',
        'Clean brush, low pressure: brush across from edge to edge, from the bottom up.',
      ],
      check: 'The pale blue changes gradually into the sand colour, and no white is left.',
      why: 'Wet sand reflects the sky. Vertical strokes make the reflection, and level strokes make it look flat.',
      real: 'Use very little pressure for the level strokes. They should only soften the vertical ones.',
      guide: [
        [
          [20, 730],
          [640, 730],
        ],
        [
          [1180, 730],
          [560, 730],
        ],
        [
          [20, 790],
          [640, 790],
        ],
        [
          [1180, 790],
          [560, 790],
        ],
        [
          [20, 850],
          [640, 850],
        ],
        [
          [1180, 850],
          [560, 850],
        ],
        [
          [200, 755],
          [200, 835],
        ],
        [
          [600, 755],
          [600, 835],
        ],
        [
          [1000, 755],
          [1000, 835],
        ],
      ],
    },
    {
      id: 'foam',
      title: 'Foam',
      brief: 'Tap pale violet for the foam in shadow, then white on top. Pull white over the crest.',
      fix: [
        ['The foam turns blue.', 'The brush picked up the water. Wash it and load it again after every seven or eight taps.'],
        ['The foam is one flat white area.', 'Keep the white to the upper part, and let the violet show below it.'],
        ['The crest looks like a line on top of the wave.', 'Pull the strokes over the edge and down, as the water falls.'],
      ],
      kits: [
        {
          tool: 'round',
          mix: {white: 22, pblue: 1, crimson: 0.6},
          amount: 1.2,
          does: 'Pale violet for foam in shadow',
          hold: {part: 'full', press: [0.7, 0.9]},
        },
        {tool: 'round', mix: {white: 1}, amount: 1.2, does: 'White for lit foam', hold: {part: 'full', press: [0.5, 0.75]}},
        {tool: 'fan', mix: {white: 1}, amount: 1.2, does: 'White for the crest', hold: {part: 'corner', press: [0.3, 0.5]}},
        {
          tool: 'liner',
          mix: {white: 3, liquid: 2},
          amount: 1,
          thin: 0.8,
          does: 'Thinned white for lines of foam',
          hold: {part: 'full', press: [0.1, 0.25]},
        },
      ],
      actions: [
        'Pale violet: tap the whole right half of the wave, from above the crest down to its foot. Reload after every eight taps.',
        'White, round brush: tap the upper part of this area, close together. Make the top edge uneven. Reload after every seven taps.',
        'Fan brush, corner: from the highest point of the crest to the foam, pull short curved strokes over the edge and down. Reload for each stroke. Then tap a thin line of white along the crest to the left.',
        'Script liner, low pressure: draw about 12 thin lines up the face of the wave. Follow its curve.',
        'White, round brush: tap a row of foam along the foot of the wave, from edge to edge.',
      ],
      check: 'White foam with a violet shadow side covers the right half. The pale green place is still clear.',
      why: 'Foam is a solid shape, with a lit side and a shadow side. The shadow is violet, not grey.',
      real: 'Load a lot of white and touch the canvas lightly. The thick paint catches the light like real foam.',
      guide: [
        {
          motion: 'fill',
          top: [
            [640, 460],
            [760, 470],
            [850, 450],
            [940, 500],
            [1040, 488],
            [1130, 530],
            [1200, 524],
          ],
          bottom: 700,
        },
        [
          [440, 428],
          [474, 420],
          [500, 440],
          [508, 470],
        ],
        [
          [520, 436],
          [554, 430],
          [580, 452],
          [588, 500],
        ],
        [
          [590, 452],
          [620, 452],
          [640, 478],
          [645, 540],
        ],
        {
          motion: 'fill',
          top: [
            [0, 696],
            [600, 696],
          ],
          bottom: 716,
        },
        [
          [180, 680],
          [210, 600],
          [260, 540],
        ],
        [
          [340, 680],
          [370, 600],
          [400, 545],
        ],
        [
          [490, 680],
          [520, 600],
          [560, 545],
        ],
      ],
    },
    {
      id: 'shore',
      title: 'Edge of the water',
      brief: 'A thin shadow line on the sand, a white line of foam above it, then pull the foam back.',
      fix: [
        ['The shadow line is too strong.', 'Mix in more white, and let the white foam cover its upper edge.'],
        ['The foam line is wavy like a rope.', 'Use long, flat curves. Look at the guide.'],
      ],
      kits: [
        {
          tool: 'liner',
          mix: {vandyke: 2, white: 2, pblue: 0.3},
          amount: 1,
          thin: 0.6,
          does: 'Thinned brown for the shadow',
          hold: {part: 'full', press: [0.8, 1]},
        },
        {tool: 'k5', mix: {white: 1}, amount: 1, does: 'White for the line of foam', hold: {part: 'corner', press: [0.7, 0.9], angle: 90}},
        {tool: 'one', mix: CLEAN, does: 'Clean brush to pull the foam back', hold: {part: 'full', press: [0.2, 0.4], angle: 0}},
      ],
      actions: [
        'Script liner: draw one long, flat curve across the sand from edge to edge. Reload for each part of the line.',
        'Knife, corner, angle 90°: lay a white line directly above the shadow line, so that it covers its upper edge. Reload after every inch and a half.',
        'Clean brush, angle 0°, low pressure: pull the upper edge of the white line up toward the wave in short strokes. Do not touch the shadow line. Wash the brush after every stroke.',
      ],
      check: 'The lower edge of the foam is sharp, with a thin shadow. The upper edge fades into the water.',
      why: 'The thin shadow lifts the foam off the sand, so the water looks as if it has a thickness.',
      real: 'Pull the foam back with a dry brush and almost no pressure, and wipe the brush after every stroke.',
      guide: [
        {
          motion: 'outline',
          along: [
            [0, 841],
            [80, 856],
            [200, 845],
            [310, 843],
            [400, 822],
            [480, 802],
            [600, 807],
            [720, 797],
            [800, 810],
            [880, 833],
            [1000, 837],
            [1100, 853],
            [1200, 850],
          ],
        },
        [
          [150, 840],
          [152, 802],
        ],
        [
          [400, 812],
          [402, 774],
        ],
        [
          [650, 796],
          [652, 758],
        ],
        [
          [900, 824],
          [902, 786],
        ],
        [
          [1120, 845],
          [1122, 807],
        ],
      ],
    },
    {
      id: 'signature',
      title: 'Signature',
      brief: 'Sign in the bottom right corner.',
      fix: SIGNATURE_FIX,
      kits: [{tool: 'liner', mix: {vandyke: 2, black: 1}, amount: 1, thin: 0.9, does: 'Thinned dark brown'}],
      actions: ['The paint for this step is already thinned. Sign on the sand in the bottom right corner with the script liner.'],
      why: 'Dark brown fits the shadow line on the sand and does not take attention away from the wave.',
      real: 'Thin dark brown with paint thinner until it flows like ink. If the line skips, add more thinner.',
      guide: [
        [
          [980, 882],
          [1150, 882],
        ],
      ],
    },
  ],
};
