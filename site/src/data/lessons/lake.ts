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
      brief: 'Small crisscross strokes from the top down. Do not reload until the water.',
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
        {tool: 'two', mix: {pblue: 1}, amount: 0.42, does: 'Blue for sky and water', hold: {part: 'full', press: [0.4, 0.6]}},
        {tool: 'two', mix: CLEAN, does: 'Clean brush for blending', hold: {part: 'full', press: [0.3, 0.45]}},
      ],
      text: 'Start at the top and work down in small crisscross strokes. Do not reload while you paint the sky: the brush loses blue and picks up white, so the sky gets lighter toward the horizon. Reload with blue for the water, and paint it from both sides at the bottom. Then wash the brush and blend with long, light horizontal strokes.',
      why: 'The gradient uses one colour. It gets lighter because the brush runs out of blue.',
      real: 'Tap the bristles into the paint instead of wiping them across it. This loads the brush evenly.',
      guide: [
        [
          [60, 70],
          [150, 130],
          [240, 60],
          [330, 130],
          [420, 60],
          [510, 130],
          [600, 60],
        ],
        [
          [40, 700],
          [430, 700],
        ],
        [
          [1160, 700],
          [770, 700],
        ],
      ],
    },
    {
      id: 'clouds',
      title: 'Clouds',
      brief: 'Small circles with one corner of the fan brush. Blend only the bottom edge.',
      fix: [
        ['The cloud is a faint grey smear.', 'The brush has picked up blue. Wash it, load white again and paint each place once.'],
        ['The top edge is gone.', 'It was blended too. Add white to the top again, and keep the clean brush below it.'],
        ['The cloud looks like a band.', 'The strokes were too long. Turn small circles in one place, then move on.'],
      ],
      kits: [
        {tool: 'fan', mix: {white: 1}, amount: 1, does: 'White for cloud tops', hold: {part: 'corner', press: [0.5, 0.75]}},
        {tool: 'two', mix: CLEAN, does: 'Clean brush for the cloud base', hold: {part: 'corner', press: [0.35, 0.5]}},
      ],
      text: 'With one corner of the fan brush, paint small circles to form the top edge of each cloud. Leave the bottom edge uneven. Load the clean 2-inch brush, and use its corner to make small circles along the bottom of the cloud until it blends into the sky. Finish with a few very light upward strokes.',
      why: 'A sharp top edge and a blended bottom edge make the cloud look three-dimensional.',
      real: 'Use only the tips of the bristles for the last upward strokes.',
      guide: [
        {
          motion: 'circles',
          along: [
            [170, 250],
            [200, 190],
            [250, 170],
            [300, 140],
            [360, 165],
            [410, 210],
            [440, 250],
          ],
        },
        {
          motion: 'circles',
          along: [
            [840, 200],
            [880, 150],
            [940, 130],
            [1000, 145],
            [1060, 200],
          ],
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
        {tool: 'k5', mix: DARK_MOUNTAIN, amount: 1, does: 'Dark mix for the mountain', hold: {press: [0.8, 1]}},
        {tool: 'two', mix: CLEAN, does: 'Clean brush to pull paint down', hold: {part: 'full', press: [0.45, 0.6]}},
      ],
      text: 'Load the edge of the knife with the dark mix. Press firmly along the top outline of the mountain. Fill the upper part. If the paint is thick, scrape some off with the knife. Then use the clean 2-inch brush to pull the paint down and outward, following the angle of the slopes.',
      why: 'The brush mixes the dark paint into the liquid white as it moves, so the base of the mountain gets lighter without a new colour.',
      real: 'Flatten the paint on the palette and cut across it with the knife. This leaves a small roll of paint on the edge.',
      guide: [RIDGE],
    },
    {
      id: 'snow',
      title: 'Snow',
      brief: 'Short strokes down the right-hand slopes with very little pressure.',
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
          mix: {white: 5, pblue: 1, black: 0.3},
          amount: 1,
          does: 'Blue-grey for the shadow side',
          hold: {part: 'full', press: [0.2, 0.4], angle: -45},
        },
      ],
      text: 'The light comes from the right. Load white on the knife and turn it to about 45°. Touch the top of each peak and move down the right-hand slopes in strokes about 1 inch long, with very low pressure. The paint should break and leave dark gaps. Then load the blue-grey mix and paint the left-hand slopes in the opposite direction.',
      why: 'The gaps show the dark rock below. If the snow is solid white, use less pressure.',
      real: 'Hold the knife nearly flat, at the end of the handle. The weight of the knife is enough pressure.',
      guide: [
        [
          [520, 208],
          [545, 262],
          [600, 330],
          [640, 400],
        ],
        [
          [372, 303],
          [395, 350],
          [430, 400],
        ],
        [
          [752, 333],
          [800, 392],
          [850, 440],
        ],
        [
          [515, 215],
          [470, 290],
          [430, 345],
        ],
      ],
    },
    {
      id: 'mist',
      title: 'Mist',
      brief: 'Tap white along the base, then lift it with very light upward strokes.',
      fix: [
        ['The whole mountain turns pale.', 'Keep to the lower third, and use less white.'],
        ['Vertical lines are left.', 'Use less pressure, and tap over the lines with a clean brush.'],
      ],
      kits: [
        {tool: 'two', mix: {white: 1, pblue: 0.04}, amount: 0.5, does: 'Small amount of white', hold: {part: 'full', press: [0.5, 0.7]}},
        {tool: 'two', mix: CLEAN, does: 'Clean brush for upward strokes', hold: {part: 'full', press: [0.1, 0.2], angle: 0}},
      ],
      text: 'Load a small amount of white on the 2-inch brush. Tap along the base of the mountain, following the slope angles. Load the clean brush and make upward strokes with very low pressure. The lower half of the mountain should become lighter and less sharp.',
      why: 'Mist separates the mountain from the trees you add next, which makes the mountain look farther away.',
      real: 'Wipe the brush on a towel often, so you do not spread the mountain colour. In the studio, Wash does the same.',
      guide: [
        {
          motion: 'taps',
          along: [
            [220, 520],
            [400, 500],
            [600, 505],
            [800, 510],
            [980, 540],
          ],
        },
      ],
    },
    {
      id: 'distantTrees',
      title: 'Distant trees and water',
      brief: 'Tap the trees. Pull straight down, then brush lightly across.',
      fix: [
        ['The trees look close.', 'They are too dark. Mix in more white.'],
        ['The reflection is a smear.', 'Pull straight down first. Brush across once, with very little pressure.'],
        ['The water line slopes.', 'Set the angle to 0 and move the knife straight across.'],
      ],
      kits: [
        {
          tool: 'one',
          mix: {white: 4, sap: 2, prus: 1.4, black: 0.6},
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
      text: 'Tap a row of distant trees along the shore. Lighter, greyer colours look farther away. With the clean 2-inch brush, pull the bottom of the trees straight down, then brush lightly across. Finish with a thin, level water line in liquid white, using the knife.',
      why: 'Pull down first, then brush across. In the other order, the paint smears and does not look like a reflection.',
      real: 'Measure the water line against the edge of the canvas. It must be level.',
      guide: [
        {
          motion: 'taps',
          along: [
            [30, 590],
            [250, 560],
            [480, 585],
            [760, 585],
            [980, 555],
            [1170, 585],
          ],
        },
        [
          [260, 610],
          [260, 720],
        ],
        [
          [940, 610],
          [940, 720],
        ],
      ],
    },
    {
      id: 'evergreens',
      title: 'Evergreen trees',
      brief: 'Start at the top with one corner. Tap from side to side, wider as you go down.',
      fix: [
        ['The tree is a solid triangle.', 'Leave gaps between the rows of taps, so that the background shows.'],
        ['The two sides are the same.', 'Vary the length of the branches from row to row.'],
        ['The highlights turn dark green.', 'Use less pressure, and load the brush again more often.'],
      ],
      kits: [
        {tool: 'fan', mix: DARK_TREE, amount: 1, does: 'Dark mix for trees', hold: {part: 'corner', press: [0.3, 0.6]}},
        {
          tool: 'fan',
          mix: {sap: 3, cad: 2, ochre: 1},
          amount: 0.5,
          thin: 0.3,
          does: 'Yellow-green for lit branches',
          hold: {part: 'corner', press: [0.1, 0.25]},
        },
      ],
      text: 'Touch the canvas with the edge of the fan brush to mark each trunk. Start at the top with one corner of the brush and tap from side to side. Press harder and go wider as you move down. Then add yellow-green to the right-hand branch tips with very low pressure.',
      why: 'Pressing bends the bristles down, which gives the branches their shape. Leave some dark paint visible, or the tree looks flat.',
      real: 'Load both sides of the fan brush. Turn it over when one side runs out of paint.',
      guide: [
        {motion: 'tree', top: [1050, 300], bottom: 760, width: 160},
        {motion: 'tree', top: [925, 420], bottom: 740, width: 110},
        {motion: 'tree', top: [95, 400], bottom: 730, width: 120},
      ],
    },
    {
      id: 'bushes',
      title: 'Bushes and near shore',
      brief: 'Tap the dark layer first. Then tap highlights on one bush at a time.',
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
      text: 'Tap a dark area along the bottom corners. Then tap thinned highlights onto one bush at a time, starting with the farthest. Leave some of the dark paint visible. Add a short, light line where the land meets the water.',
      why: 'Thin paint sticks to thick paint. If a highlight mixes into the dark layer, the paint is too thick.',
      real: 'Give each bush its own outline. Evenly spaced taps look like a pattern.',
      guide: [
        {
          motion: 'taps',
          along: [
            [0, 750],
            [150, 725],
            [300, 770],
            [430, 840],
            [520, 895],
          ],
        },
        {
          motion: 'taps',
          along: [
            [1200, 745],
            [1050, 750],
            [900, 780],
            [790, 850],
            [740, 895],
          ],
        },
      ],
    },
    {
      id: 'signature',
      title: 'Signature',
      brief: 'Sign in the bottom left corner.',
      fix: SIGNATURE_FIX,
      kits: [{tool: 'liner', mix: {red: 1}, amount: 1, thin: 0.9, does: 'Thinned red'}],
      text: 'The paint for this step is already thinned. Sign in the bottom left corner with the script liner.',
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
