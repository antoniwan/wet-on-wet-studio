import type {Mix} from '../paints.ts';
import {CLEAN, COAT, DARK_TREE, SIGNATURE_FIX, type Lesson} from './common.ts';

const WOOD: Mix = {vandyke: 3, sienna: 1, black: 1};

export const cabin: Lesson = {
  id: 'cabin',
  name: 'Winter cabin',
  image: 'images/cabin.jpg',
  steps: [
    COAT,
    {
      id: 'sky',
      title: 'Winter sky',
      brief: 'Pale orange low behind the cabin, then violet, then blue-grey up to the top edge. Add thin clouds.',
      fix: [
        ['The pale orange turns grey.', 'The brush carried blue down. Wash it, and always blend from the orange up to the blue.'],
        ['The crosses stay visible.', 'Blend again with long strokes and little pressure, and wash the brush after every stroke.'],
        ['The clouds have hard edges.', 'Pull the clean brush along each cloud once, with little pressure.'],
      ],
      kits: [
        {
          tool: 'two',
          mix: {white: 20, indian: 1, red: 1},
          amount: 0.6,
          does: 'Pale orange near the horizon',
          hold: {part: 'full', press: [0.4, 0.6]},
        },
        {
          tool: 'two',
          mix: {white: 14, crimson: 0.9, prus: 0.7},
          amount: 0.6,
          does: 'Pale violet in the middle',
          hold: {part: 'full', press: [0.4, 0.6]},
        },
        {
          tool: 'two',
          mix: {white: 6, prus: 2, crimson: 0.5},
          amount: 0.6,
          does: 'Blue-grey at the top',
          hold: {part: 'full', press: [0.4, 0.6]},
        },
        {
          tool: 'one',
          mix: {white: 16, crimson: 0.7, red: 0.6},
          amount: 0.8,
          does: 'Pale pink for clouds',
          hold: {part: 'corner', press: [0.25, 0.4], angle: 90},
        },
        {tool: 'two', mix: CLEAN, does: 'Clean brush for blending', hold: {part: 'full', press: [0.1, 0.45]}},
      ],
      actions: [
        'Paint with short crisscross strokes, and reload after every six crosses. Pale orange: fill a low area right of the middle, a little below half the height of the canvas.',
        'Pale violet: fill the space on both sides of the orange and a band above it.',
        'Blue-grey: fill the rest, up to the top edge.',
        'Clean brush: blend from the orange up to the top edge with crisscross strokes, twice. Then blend once more with long, slightly curved strokes from edge to edge.',
        'Pale pink, 1-inch brush, corner: draw six thin clouds as flat zigzag lines that rise a little to the right. Pull the clean brush along each one once.',
      ],
      check:
        'The colour changes gradually from pale orange to blue-grey, with thin pink clouds. The lower part of the canvas is still white.',
      why: 'The trees and the cabin are dark. A pale sky behind them makes their outlines easy to see.',
      real: 'These mixes are mostly white. Put out the white first and add the strong colours to it a little at a time.',
      guide: [
        {
          motion: 'zigzag',
          along: [
            [500, 460],
            [1100, 460],
          ],
        },
        {
          motion: 'zigzag',
          along: [
            [560, 400],
            [1040, 400],
          ],
        },
        {
          motion: 'zigzag',
          along: [
            [40, 460],
            [420, 460],
          ],
        },
        {
          motion: 'zigzag',
          along: [
            [40, 330],
            [1160, 330],
          ],
        },
        {
          motion: 'zigzag',
          along: [
            [40, 220],
            [1160, 220],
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
            [40, 40],
            [1160, 40],
          ],
        },
        [
          [570, 322],
          [820, 306],
          [1070, 290],
        ],
        [
          [330, 264],
          [520, 250],
          [710, 236],
        ],
        [
          [860, 228],
          [1030, 214],
          [1190, 202],
        ],
        [
          [170, 344],
          [340, 336],
          [510, 328],
        ],
      ],
    },
    {
      id: 'woods',
      title: 'Distant woods',
      brief: 'Tap a pale row of trees and soften its base. Then tap a lower, darker row in front.',
      fix: [
        ['Both rows look the same.', 'Make the back row lighter, and soften its base before you add the next one.'],
        ['The row looks like a hedge.', 'Vary the height more. Stack more taps in some places and fewer in others.'],
      ],
      kits: [
        {
          tool: 'one',
          mix: {white: 12, prus: 2, crimson: 1, vandyke: 1},
          amount: 0.7,
          does: 'Pale violet for the back row',
          hold: {part: 'corner', press: [0.4, 0.6], angle: 90},
        },
        {
          tool: 'one',
          mix: {white: 5, prus: 2, vandyke: 1},
          amount: 0.8,
          does: 'Dark blue-grey for the front row',
          hold: {part: 'corner', press: [0.4, 0.6], angle: 90},
        },
        {tool: 'two', mix: CLEAN, does: 'Clean brush to soften the base', hold: {part: 'full', press: [0.4, 0.6]}},
      ],
      actions: [
        'Pale violet, corner, angle 90°: tap a row of trees from edge to edge, along the bottom of the orange. Stack the taps from the base up, 1.5 to 3.5 inches high. Reload after every eight columns.',
        'Clean brush: tap once along the base of the row. Turn the brush between taps.',
        'Dark blue-grey: tap a second row in front, half an inch to 1.5 inches high.',
        'Clean brush: tap two rows along the base to soften it.',
      ],
      check: 'Pale trees of different heights stand behind a lower, darker row. The sky shows above them.',
      why: 'Distant trees are paler and have less detail than near ones. Two values are enough to show depth.',
      real: 'Touch the canvas with the top corner only, and do not reload too often. Paler taps look farther away.',
      guide: [
        {
          motion: 'fill',
          top: [
            [0, 430],
            [150, 395],
            [300, 440],
            [500, 385],
            [700, 430],
            [860, 380],
            [1000, 430],
            [1200, 400],
          ],
          bottom: 560,
        },
      ],
    },
    {
      id: 'evergreens',
      title: 'Evergreens with snow',
      brief: 'Paint three dark trees on each side. Then tap snow on the branches with thinned white.',
      fix: [
        ['The snow turns green.', 'The brush picked up dark paint. Wash it and load white again after every eight or nine taps.'],
        ['The tree is white all over.', 'Leave gaps between the taps, so that dark branches show between the snow.'],
        ['The tree is a solid triangle.', 'Make some rows shorter than others, so that the background shows at the sides.'],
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
        {tool: 'fan', mix: {white: 1}, amount: 1, thin: 0.6, does: 'Thinned white for snow', hold: {part: 'corner', press: [0.35, 0.55]}},
      ],
      actions: [
        'Trunk: set the fan brush to Edge, angle 90°, low pressure. Draw one thin vertical line for each tree.',
        'Branches: change to Corner and angle 0°. Start with one tap at the top. Tap each new row so close that it overlaps the row above, and a little wider. Change to Full when the tree is wider than the brush. Reload after every four rows.',
        'Finish one tree before you start the next. Vary their heights.',
        'Thinned white, corner: tap across the branches in rows about a third of an inch apart. Leave out every third tap. Wash and reload after every nine taps.',
      ],
      check: 'The trees are dark with broken white on the branches. A wide space is open between the two groups.',
      why: 'Thin paint sticks to thick paint. Thinned white stays on top of the dark layer instead of mixing into it.',
      real: 'Thin the white with a little liquid white or paint thinner until it is as soft as cream.',
      guide: [
        {motion: 'tree', top: [262, 300], bottom: 590, width: 120},
        {motion: 'tree', top: [60, 210], bottom: 620, width: 168},
        {motion: 'tree', top: [160, 120], bottom: 625, width: 192},
        {motion: 'tree', top: [1010, 330], bottom: 590, width: 112},
        {motion: 'tree', top: [1090, 190], bottom: 620, width: 176},
        {motion: 'tree', top: [1180, 280], bottom: 620, width: 140},
      ],
    },
    {
      id: 'walls',
      title: 'Cabin walls',
      brief: 'Scrape away the wet paint, then pull dark brown down for both walls. Draw light lines for the logs.',
      fix: [
        [
          'The walls look violet or grey.',
          'Wet paint was left on the canvas. Scrape it off with the clean knife and paint the wall again.',
        ],
        ['The lines of the logs disappear.', 'Thin the light brown more, and load the liner for each line.'],
        ['The walls lean.', 'Set the angle to 0 and pull the knife straight down.'],
      ],
      kits: [
        {tool: 'k5', mix: CLEAN, does: 'Clean knife to remove paint', hold: {part: 'full', press: [0.8, 1], angle: 0}},
        {tool: 'k5', mix: WOOD, amount: 1, does: 'Dark brown for the walls', hold: {part: ['full', 'corner'], press: [0.9, 1]}},
        {
          tool: 'liner',
          mix: {white: 4, sienna: 2, ochre: 2},
          amount: 1,
          thin: 0.8,
          does: 'Thinned light brown for the logs',
          hold: {part: 'full', press: [0.25, 0.45]},
        },
      ],
      actions: [
        'Clean knife, angle 0°: scrape the wet paint off inside the outline, with strokes straight down. Wash the knife after every stroke.',
        'Dark brown, full, angle 0°: pull the long wall on the right down from the line of the roof, in overlapping strokes. Reload after every stroke.',
        'Dark brown, corner: fill the end wall on the left. Turn the blade to match the slope of the roof, and start each stroke on that slope.',
        'Light brown, script liner, low pressure: draw level lines across both walls, a quarter of an inch apart. Reload for each line.',
      ],
      check: 'The cabin has two solid dark walls with thin level lines, and the end wall has a point at the top.',
      why: 'The knife lifts off the wet background, so the dark brown does not mix with it and its edges stay sharp.',
      real: 'Scrape gently, with the blade nearly flat, so that you do not damage the canvas. Wipe the knife after every stroke.',
      guide: [
        {
          motion: 'outline',
          along: [
            [560, 618],
            [560, 505],
            [625, 436],
            [690, 505],
            [690, 618],
          ],
        },
        {
          motion: 'outline',
          along: [
            [690, 502],
            [903, 502],
            [903, 618],
            [560, 618],
          ],
        },
        [
          [725, 510],
          [725, 605],
        ],
        [
          [800, 510],
          [800, 605],
        ],
        [
          [875, 510],
          [875, 605],
        ],
      ],
    },
    {
      id: 'roof',
      title: 'Roof, door and windows',
      brief: 'Pull the snow of the roof across with one wide stroke. Add a chimney, the door and two windows.',
      fix: [
        ['The roof has gaps.', 'The knife ran out of paint. Cover the whole blade and repeat the stroke in the same direction.'],
        ['The right end of the roof is not parallel to the left.', 'Keep the same angle for the whole stroke.'],
        ['The windows turn brown.', 'Load the knife again for each window, and use one stroke for each half.'],
      ],
      kits: [
        {
          tool: 'k10',
          mix: {white: 1},
          amount: 1,
          does: 'White for the wide side of the roof',
          hold: {part: 'full', press: [0.8, 1], angle: 45},
        },
        {tool: 'k5', mix: {white: 1}, amount: 1, does: 'White for the narrow side', hold: {part: 'full', press: [0.9, 1], angle: -45}},
        {tool: 'k5', mix: WOOD, amount: 1, does: 'Dark brown for the door', hold: {part: 'corner', press: [0.9, 1], angle: 0}},
        {
          tool: 'k5',
          mix: {white: 2, cad: 2, indian: 1},
          amount: 1,
          does: 'Yellow for the windows',
          hold: {part: 'corner', press: [0.9, 1], angle: 0},
        },
        {
          tool: 'liner',
          mix: WOOD,
          amount: 1,
          thin: 0.9,
          does: 'Thinned brown for the window bars',
          hold: {part: 'full', press: [0.5, 0.7]},
        },
      ],
      actions: [
        'No. 5 knife, dark brown, corner, angle 0°: pull a short chimney down above the right half of the long wall. Put a little white on its top.',
        'No. 10 knife, angle 45°: put the blade on the right-hand slope of the end wall, from the point down to the long wall. Pull it level to the right, a little past the end of the wall. Reload and repeat once.',
        'No. 5 knife, angle -45°: cover the left-hand slope of the end wall with two very short strokes.',
        'Dark brown, corner, angle 0°: pull the door down in the middle of the end wall.',
        'Yellow, corner, angle 0°: pull two strokes next to each other for each of the two windows on the long wall. Reload for every stroke. Then draw a thin cross on each window with the script liner.',
      ],
      check: 'The roof is solid white with straight edges. A chimney, a dark door and two yellow windows are visible.',
      why: 'The blade is as long as the slope of the roof. One stroke at a fixed angle paints both of its ends parallel.',
      real: 'Load a roll of paint along the whole edge of the knife and touch the canvas lightly, so that the paint pulls off.',
      guide: [
        {
          motion: 'outline',
          along: [
            [625, 430],
            [845, 430],
            [912, 500],
            [692, 500],
            [625, 430],
          ],
        },
        [
          [660, 464],
          [880, 464],
        ],
        [
          [625, 545],
          [625, 612],
        ],
        [
          [760, 536],
          [760, 564],
        ],
        [
          [830, 536],
          [830, 564],
        ],
      ],
    },
    {
      id: 'snow',
      title: 'Snow on the ground',
      brief: 'Lay pale blue over the whole ground. Then paint white banks, and leave the path blue.',
      fix: [
        ['The snow is flat.', 'Leave pale blue between the white banks. The blue is the shadow.'],
        ['Green or brown runs into the snow.', 'The brush touched the trees or the walls. Wash it and reload before every stroke.'],
        ['The path has disappeared.', 'End the white strokes on each side of it. To repair it, paint pale blue over the white.'],
      ],
      kits: [
        {
          tool: 'one',
          mix: {white: 26, pblue: 1, crimson: 0.4},
          amount: 1,
          does: 'Pale blue for shadows',
          hold: {part: 'full', press: [0.4, 0.55]},
        },
        {tool: 'one', mix: {white: 1}, amount: 1.2, does: 'White for lit snow', hold: {part: 'full', press: [0.25, 0.6]}},
        {tool: 'two', mix: CLEAN, does: 'Clean brush to soften the bank', hold: {part: 'full', press: [0.25, 0.4], angle: 0}},
      ],
      actions: [
        'Pale blue: cover the ground below the cabin with overlapping, slightly curved rows. Paint from each edge to the middle, and reload for each half.',
        'White: tap three rows over the base of the trees and of the cabin, from edge to edge. Leave the space in front of the door free. Reload after every nine taps.',
        'Clean 2-inch brush, angle 0°: pull the lower side of this bank down in short strokes. Leave the path free. Wash the brush after every stroke.',
        'White: paint four curved banks on each side, from the outer edge toward the path. Paint two or three strokes below each other for each bank, with less pressure each time. Then pull the clean 2-inch brush along the lowest one.',
      ],
      check: 'The cabin and the trees stand in white snow. A pale blue path leads from the door to the bottom edge.',
      why: 'Snow in shadow reflects the blue of the sky. White looks like light only next to a slightly darker colour.',
      real: 'Put the white on in one direction and leave it. Each further stroke mixes it with the blue below.',
      guide: [
        {
          motion: 'fill',
          top: [
            [0, 606],
            [590, 606],
          ],
          bottom: 640,
        },
        {
          motion: 'fill',
          top: [
            [660, 606],
            [1190, 606],
          ],
          bottom: 640,
        },
        [
          [20, 712],
          [270, 688],
          [530, 718],
        ],
        [
          [1190, 718],
          [950, 696],
          [710, 722],
        ],
        [
          [20, 792],
          [230, 762],
          [460, 800],
        ],
        [
          [1190, 804],
          [950, 772],
          [710, 812],
        ],
        [
          [20, 878],
          [180, 850],
          [370, 886],
        ],
        [
          [1190, 888],
          [930, 860],
          [650, 896],
        ],
      ],
    },
    {
      id: 'bareTree',
      title: 'Bare tree',
      brief: 'Paint a thick trunk, then limbs that divide and get thinner toward the ends. Add light and snow.',
      fix: [
        ['The limbs are the same thickness everywhere.', 'Start each limb with several lines side by side, and end it with one.'],
        ['The lines break.', 'The paint is not thin enough, or the liner is empty. Load it again and move more slowly.'],
        ['Both sides are the same.', 'Start the limbs at different heights, and vary their length and angle.'],
      ],
      kits: [
        {
          tool: 'fil',
          mix: WOOD,
          amount: 1,
          does: 'Dark brown for the base of the trunk',
          hold: {part: 'full', press: [0.5, 0.7], angle: 0},
        },
        {tool: 'liner', mix: WOOD, amount: 1, thin: 0.9, does: 'Thinned brown for the limbs', hold: {part: 'full', press: [0.1, 0.8]}},
        {
          tool: 'liner',
          mix: {white: 5, ochre: 1.5, sienna: 1.5},
          amount: 1,
          thin: 0.9,
          does: 'Thinned light brown for the bark',
          hold: {part: 'full', press: [0.3, 0.4]},
        },
        {
          tool: 'liner',
          mix: {white: 1},
          amount: 1.2,
          thin: 0.5,
          does: 'Thinned white for snow on the limbs',
          hold: {part: 'full', press: [0.6, 0.8]},
        },
        {tool: 'one', mix: {white: 1}, amount: 1, does: 'White for snow at the base', hold: {part: 'full', press: [0.4, 0.6]}},
      ],
      actions: [
        'Filbert brush, angle 0°: paint the base of the trunk to the left of the cabin, with three strokes side by side from the snow up.',
        'Script liner: continue the trunk upward with long lines close together. It is three quarters of an inch wide at the base and half as wide at the top.',
        'Draw five limbs outward and up. Start each one with several lines side by side, and let it bend a little.',
        'Divide each limb into two shorter and thinner ones, and add a side branch. Repeat this until the twigs are single lines with very low pressure.',
        'Light brown: add short vertical lines to the right side of the trunk. White: draw a thin line on top of the limbs that lie most level.',
        '1-inch brush, white: tap a little snow over the base of the trunk.',
      ],
      check: 'The trunk is wide at the base, the limbs get thinner at every fork, and the sky shows between the twigs.',
      why: 'At every fork the wood divides, so each part is thinner than the limb before it. Follow the direction of growth, from the trunk outward.',
      real: 'Thin the paint until it flows like ink. Turn the liner in the paint to bring the hairs to a point.',
      guide: [
        [
          [434, 672],
          [438, 610],
          [433, 550],
          [440, 490],
          [436, 445],
        ],
        [
          [438, 446],
          [446, 400],
          [448, 360],
        ],
        [
          [436, 462],
          [404, 424],
          [368, 392],
        ],
        [
          [440, 492],
          [482, 456],
          [516, 424],
        ],
        [
          [434, 528],
          [388, 500],
          [344, 484],
        ],
        [
          [438, 556],
          [466, 536],
          [488, 524],
        ],
        [
          [448, 360],
          [424, 310],
          [404, 262],
        ],
        [
          [448, 360],
          [484, 312],
          [508, 270],
        ],
        [
          [368, 392],
          [330, 360],
          [300, 316],
        ],
        [
          [516, 424],
          [560, 398],
          [600, 380],
        ],
      ],
    },
    {
      id: 'fence',
      title: 'Fence',
      brief: 'Four posts that get larger toward the left, two wires, and snow on top of each post.',
      fix: [
        ['The fence does not go back into the distance.', 'Make each post shorter than the one before it, and place its base higher.'],
        ['The posts have rounded or ragged ends.', 'Start and stop with the same pressure. Snow covers the tops.'],
      ],
      kits: [
        {tool: 'fil', mix: WOOD, amount: 1, does: 'Dark brown for posts', hold: {part: 'full', press: [0.6, 0.8], angle: 0}},
        {tool: 'liner', mix: WOOD, amount: 1, thin: 0.9, does: 'Thinned brown for wires', hold: {part: 'full', press: [0.5, 0.7]}},
        {tool: 'k5', mix: {white: 1}, amount: 1, does: 'White for snow on the posts', hold: {part: 'corner', press: [0.8, 1], angle: 0}},
      ],
      actions: [
        'Filbert brush, angle 0°: paint four posts from the top down. Start with the largest at the left edge, 2.5 inches high. The last one stands near the bare tree and is 1 inch high. Paint each post twice.',
        'Script liner: connect the posts with two wires. Let each wire hang a little between the posts. Reload for each part.',
        'Knife, corner, angle 0°: place a short white stroke on top of each post.',
      ],
      check: 'The posts get smaller and closer together toward the tree, and each has white on top.',
      why: 'Equal posts look smaller and closer together the farther away they are. This leads the eye to the cabin.',
      real: 'Mark the tops and the bases with two light lines first. They come closer together in the distance.',
      guide: [
        [
          [60, 702],
          [62, 820],
        ],
        [
          [200, 674],
          [202, 762],
        ],
        [
          [310, 654],
          [312, 720],
        ],
        [
          [395, 638],
          [397, 688],
        ],
        [
          [60, 740],
          [200, 702],
          [310, 676],
          [395, 656],
        ],
        [
          [60, 778],
          [200, 731],
          [310, 697],
          [395, 671],
        ],
      ],
    },
    {
      id: 'signature',
      title: 'Signature',
      brief: 'Sign in the bottom right corner.',
      fix: SIGNATURE_FIX,
      kits: [{tool: 'liner', mix: {red: 1}, amount: 1, thin: 0.9, does: 'Thinned red'}],
      actions: ['The paint for this step is already thinned. Sign in the bottom right corner with the script liner.'],
      why: 'Red is easy to see on the snow, and a small line does not take attention away from the cabin.',
      real: 'Thin bright red with paint thinner until it flows like ink. If the line skips, add more thinner.',
      guide: [
        [
          [980, 866],
          [1150, 866],
        ],
      ],
    },
  ],
};
