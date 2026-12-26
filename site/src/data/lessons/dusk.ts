import type {Mix} from '../paints.ts';
import {CLEAN, COAT, SIGNATURE_FIX, type Lesson} from './common.ts';

const SILHOUETTE: Mix = {black: 3, prus: 1, vandyke: 1};

export const dusk: Lesson = {
  id: 'dusk',
  name: 'Evening glow',
  image: 'images/dusk.jpg',
  steps: [
    COAT,
    {
      id: 'sky',
      title: 'Yellow and orange sky',
      brief: 'Overlapping crisscross rows: yellow in the middle, then orange above and below.',
      fix: [
        [
          'The yellow turns orange everywhere.',
          'The brush still held orange. Wash it before you go back to yellow, and keep the middle clear.',
        ],
        ['Flat stripes are left.', 'Use short crisscross strokes instead of long horizontal ones.'],
      ],
      kits: [
        {tool: 'two', mix: {cad: 3, white: 1}, amount: 0.6, does: 'Yellow for the horizon', hold: {part: 'full', press: [0.45, 0.6]}},
        {tool: 'two', mix: {indian: 3, red: 1}, amount: 0.5, does: 'Orange above and below', hold: {part: 'full', press: [0.3, 0.5]}},
      ],
      actions: [
        'Yellow: paint three overlapping rows of crisscross strokes across the middle of the canvas. Paint each row from the left edge to the centre, reload, then paint from the right edge to the centre.',
        'Orange: paint one row above the yellow and one below, in the same way.',
        'Orange, less pressure: paint both rows again, a little closer to the yellow, so that they overlap its edge. Do not paint into the middle of the yellow.',
      ],
      check: 'No white shows between the rows. The top third and the bottom quarter are still white.',
      why: 'Work from light to dark. A small amount of dark paint changes yellow a lot, and you cannot remove it.',
      real: 'Clean the brush or use another one between yellow and any other colour.',
      guide: [
        {
          motion: 'zigzag',
          along: [
            [40, 360],
            [1160, 360],
          ],
        },
        {
          motion: 'zigzag',
          along: [
            [40, 440],
            [1160, 440],
          ],
        },
        {
          motion: 'zigzag',
          along: [
            [40, 510],
            [1160, 510],
          ],
        },
        {
          motion: 'zigzag',
          along: [
            [40, 580],
            [1160, 580],
          ],
        },
        {
          motion: 'zigzag',
          along: [
            [40, 655],
            [1160, 655],
          ],
        },
      ],
    },
    {
      id: 'darkSky',
      title: 'Dark sky and corners',
      brief: 'Cover all the white with violet and the dark mix. Blend outward from the light, and wash after each row.',
      fix: [
        ['Green or brown patches appear.', 'Blue has reached the yellow. Lift it off with a clean knife and paint orange there again.'],
        ['The light area gets dark.', 'Wash the brush after each pass, and always blend from light to dark.'],
      ],
      kits: [
        {tool: 'two', mix: {white: 8, crimson: 4, pblue: 1}, amount: 0.55, does: 'Violet', hold: {part: 'full', press: [0.45, 0.6]}},
        {
          tool: 'two',
          mix: {white: 4, crimson: 3, prus: 2, black: 1},
          amount: 0.7,
          does: 'Dark mix for the corners',
          hold: {part: 'full', press: [0.5, 0.7]},
        },
        {tool: 'two', mix: CLEAN, does: 'Clean brush for blending', hold: {part: 'full', press: [0.25, 0.45]}},
      ],
      actions: [
        'Violet: paint two rows above the orange and one below. Paint from each side to the centre and reload for each half.',
        'Dark mix: cover everything that is still white, about three rows at the top and two at the bottom. Reload for each half row.',
        'Clean brush: start at the yellow and blend row by row up to the top edge with crisscross strokes. Overlap half of the row before, start each row from the other side, and wash the brush after every row. Then blend from the yellow down to the bottom edge in the same way.',
        'Blend once more with long, light strokes from edge to edge, in the same order. Start each stroke from the other side. Wash the brush after every stroke.',
      ],
      check: 'No white is left. The colour changes gradually from yellow in the middle to dark violet at the top and bottom.',
      why: 'Blue mixed with yellow makes green. The crimson and orange between them prevent that.',
      real: 'Wipe the brush after each pass, so you do not carry dark paint into the light area.',
      guide: [
        {
          motion: 'zigzag',
          along: [
            [40, 285],
            [1160, 285],
          ],
        },
        {
          motion: 'zigzag',
          along: [
            [40, 215],
            [1160, 215],
          ],
        },
        {
          motion: 'zigzag',
          along: [
            [40, 135],
            [1160, 135],
          ],
        },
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
            [40, 725],
            [1160, 725],
          ],
        },
        {
          motion: 'zigzag',
          along: [
            [40, 800],
            [1160, 800],
          ],
        },
        {
          motion: 'zigzag',
          along: [
            [40, 870],
            [1160, 870],
          ],
        },
      ],
    },
    {
      id: 'hills',
      title: 'Distant hills',
      brief: 'Tap the light row first, soften its base, then tap the darker row in front.',
      fix: [
        ['Both rows look the same.', 'Make the back row lighter, and soften its base before you add the next one.'],
        ['The treetops are too large.', 'Let only the corner touch, and use less pressure.'],
        [
          'Dark streaks cross the water.',
          'The brush carried dark paint. Wash it before every stroke, and brush from the light water toward the dark.',
        ],
      ],
      kits: [
        {
          tool: 'one',
          mix: {white: 10, crimson: 4, prus: 2, vandyke: 1},
          amount: 0.8,
          does: 'Light violet for distant hills',
          hold: {part: 'corner', press: [0.45, 0.65], angle: 90},
        },
        {
          tool: 'one',
          mix: {crimson: 1, prus: 2, black: 1},
          amount: 0.9,
          does: 'Dark violet for nearer hills',
          hold: {part: 'corner', press: [0.5, 0.7], angle: 90},
        },
        {tool: 'two', mix: CLEAN, does: 'Clean brush for mist and reflections', hold: {part: 'full', press: [0.1, 0.5]}},
      ],
      actions: [
        'Light violet, corner, angle 90°: tap a solid row of trees across the whole canvas, 1 to 2 inches high, a little below the yellow. Stack the taps. Reload after every seven columns.',
        'Clean brush: tap along the base of the row to soften it.',
        'Dark violet: tap a second row in front, only on the left third and the right third. Make it higher toward the edges.',
        'Clean brush, light pressure: pull the base straight down, about as far as the trees above it are high. Then set the pressure to the minimum and brush across, from the middle to each side. Wash the brush before every stroke.',
      ],
      check:
        'The pale row shows in the middle, and the dark row covers most of it at the sides. The water between the dark reflections stays light.',
      why: 'Closer layers are darker and sharper. This difference shows depth.',
      real: 'Turn the brush so that only the top corner touches the canvas. This makes small treetops.',
      guide: [
        {
          motion: 'fill',
          top: [
            [0, 520],
            [200, 505],
            [400, 535],
            [560, 560],
            [700, 560],
            [850, 545],
            [1000, 515],
            [1200, 505],
          ],
          bottom: 596,
        },
        {
          motion: 'outline',
          along: [
            [0, 525],
            [170, 565],
            [340, 604],
          ],
        },
        {
          motion: 'outline',
          along: [
            [800, 604],
            [970, 565],
            [1200, 520],
          ],
        },
      ],
    },
    {
      id: 'trees',
      title: 'Dark trees and bushes',
      brief: 'Draw the trunks. Tap overlapping rows, wider as you go down. No highlights.',
      fix: [
        ['The trees look grey.', 'The brush has picked up the sky. Wash it and load it again.'],
        ['The tree is a solid triangle.', 'Make some rows shorter than others, so that the sky shows at the sides.'],
      ],
      kits: [
        {
          tool: 'fan',
          mix: SILHOUETTE,
          amount: 0.3,
          does: 'Dark mix for trunks',
          hold: {part: 'edge', press: [0.15, 0.3], angle: 90},
        },
        {
          tool: 'fan',
          mix: SILHOUETTE,
          amount: 1,
          does: 'Dark mix for branches',
          hold: {part: ['corner', 'full'], press: [0.3, 0.6], angle: 0},
        },
        {
          tool: 'round',
          mix: SILHOUETTE,
          amount: 1,
          does: 'Dark mix for the foreground',
          hold: {part: 'full', press: [0.75, 0.95]},
        },
        {
          tool: 'k5',
          mix: {liquid: 3, indian: 1},
          amount: 0.7,
          thin: 0.8,
          does: 'Liquid white and yellow for the water',
          hold: {part: 'full', press: [0.45, 0.65], angle: 0},
        },
      ],
      actions: [
        'Paint three trees on the left and two shorter ones on the right.',
        'Trunk: set the fan brush to Edge, angle 90°, low pressure. Draw one thin vertical line.',
        'Branches: change to Corner and angle 0°. Overlap the rows, each a little wider. Change to Full when the tree is wider than the brush. Reload after every four rows.',
        'Round brush: fill the bottom corners from the base of the trees to the bottom edge, and add a low strip between them. Reload after every 12 taps.',
        'Knife, angle 0°: add four or five short, level lines in the middle of the water.',
      ],
      check: 'The trees and bushes form one solid dark shape on each side.',
      why: 'The sky looks brighter next to very dark trees.',
      real: 'Mix a little blue and brown into black. Pure black looks flat.',
      guide: [
        {motion: 'tree', top: [190, 200], bottom: 790, width: 192},
        {motion: 'tree', top: [70, 300], bottom: 800, width: 168},
        {motion: 'tree', top: [318, 420], bottom: 780, width: 116},
        {motion: 'tree', top: [1085, 440], bottom: 780, width: 112},
        {motion: 'tree', top: [1165, 370], bottom: 790, width: 132},
        {
          motion: 'fill',
          top: [
            [0, 780],
            [240, 790],
            [420, 850],
            [600, 888],
            [800, 888],
            [1000, 845],
            [1150, 780],
            [1200, 785],
          ],
          bottom: 892,
        },
        [
          [520, 616],
          [690, 616],
        ],
        [
          [560, 668],
          [640, 668],
        ],
        [
          [690, 712],
          [745, 712],
        ],
        [
          [600, 748],
          [650, 748],
        ],
      ],
    },
    {
      id: 'signature',
      title: 'Signature',
      brief: 'Sign in the bottom right corner.',
      fix: SIGNATURE_FIX,
      kits: [{tool: 'liner', mix: {red: 1, indian: 0.4}, amount: 1, thin: 0.9, does: 'Thinned red'}],
      actions: ['The paint for this step is already thinned. Sign in the bottom right corner with the script liner.'],
      why: 'Thinned paint stays on top of thick paint, as with the highlights in Mountain lake.',
      real: 'Thin a warm red with paint thinner until it flows like ink. Oil paint takes weeks to dry. Do not touch the surface until it is dry.',
      guide: [
        [
          [980, 862],
          [1150, 862],
        ],
      ],
    },
  ],
};
