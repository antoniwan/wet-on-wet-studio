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
      brief: 'Crisscross strokes: yellow in the middle, then orange above and below.',
      fix: [
        [
          'The yellow turns orange everywhere.',
          'The brush still held orange. Wash it before you go back to yellow, and keep the middle clear.',
        ],
        ['Flat stripes are left.', 'Use short crisscross strokes instead of long horizontal ones.'],
      ],
      kits: [
        {tool: 'two', mix: {cad: 3, white: 1}, amount: 0.6, does: 'Yellow for the horizon', hold: {part: 'full', press: [0.45, 0.6]}},
        {tool: 'two', mix: {indian: 2, red: 1}, amount: 0.5, does: 'Orange above and below', hold: {part: 'full', press: [0.3, 0.5]}},
      ],
      text: 'Paint a yellow band across the middle with crisscross strokes. Then add orange above and below it. Overlap the edges, but do not paint back into the yellow.',
      why: 'Work from light to dark. A small amount of dark paint changes yellow a lot, and you cannot remove it.',
      real: 'Clean the brush or use another one between yellow and any other colour.',
      guide: [
        {
          motion: 'zigzag',
          along: [
            [40, 500],
            [1160, 500],
          ],
        },
        {
          motion: 'zigzag',
          along: [
            [40, 370],
            [1160, 370],
          ],
        },
        {
          motion: 'zigzag',
          along: [
            [40, 640],
            [1160, 640],
          ],
        },
      ],
    },
    {
      id: 'darkSky',
      title: 'Dark sky and corners',
      brief: 'Crisscross violet, then the darkest mix in the corners. Blend outward from the light.',
      fix: [
        ['Green or brown patches appear.', 'Blue has reached the yellow. Lift it off with a clean knife and paint orange there again.'],
        ['The light area gets dark.', 'Wash the brush after each pass, and always blend from light to dark.'],
      ],
      kits: [
        {tool: 'two', mix: {crimson: 2, pblue: 1}, amount: 0.55, does: 'Violet', hold: {part: 'full', press: [0.45, 0.6]}},
        {
          tool: 'two',
          mix: {prus: 2, crimson: 1, black: 1},
          amount: 0.7,
          does: 'Dark mix for the corners',
          hold: {part: 'full', press: [0.5, 0.7]},
        },
        {tool: 'two', mix: CLEAN, does: 'Clean brush for blending', hold: {part: 'full', press: [0.25, 0.45]}},
      ],
      text: 'Paint violet above the orange with crisscross strokes. Add the darkest mix to the top corners and along the bottom. Then load the clean brush and blend outward from the light area with long horizontal strokes.',
      why: 'Blue mixed with yellow makes green. The crimson and orange between them prevent that.',
      real: 'Wipe the brush after each pass, so you do not carry dark paint into the light area.',
      guide: [
        {
          motion: 'zigzag',
          along: [
            [40, 230],
            [1160, 230],
          ],
        },
        {
          motion: 'zigzag',
          along: [
            [40, 70],
            [1160, 70],
          ],
        },
        {
          motion: 'zigzag',
          along: [
            [40, 830],
            [1160, 830],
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
      ],
      kits: [
        {
          tool: 'one',
          mix: {crimson: 2, prus: 1.5, white: 2.5, vandyke: 0.6},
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
        {tool: 'two', mix: CLEAN, does: 'Clean brush for mist and reflections', hold: {part: 'full', press: [0.45, 0.6]}},
      ],
      text: 'Tap a light row of trees near the horizon. Blend its base with the clean 2-inch brush. Then tap a second, darker row in front of it on both sides. Pull the reflections straight down and brush lightly across.',
      why: 'Closer layers are darker and sharper. This difference shows depth.',
      real: 'Turn the brush so that only the top corner touches the canvas. This makes small treetops.',
      guide: [
        {
          motion: 'taps',
          along: [
            [0, 520],
            [250, 545],
            [500, 560],
            [760, 555],
            [1000, 530],
            [1200, 505],
          ],
        },
      ],
    },
    {
      id: 'trees',
      title: 'Dark trees and bushes',
      brief: 'Tap the trees with one corner, wider as you go down. No highlights.',
      fix: [
        ['The trees look grey.', 'The brush has picked up the sky. Wash it and load it again.'],
        ['The tree is a solid triangle.', 'Leave gaps between the rows of taps, so that the sky shows.'],
      ],
      kits: [
        {
          tool: 'fan',
          mix: SILHOUETTE,
          amount: 1,
          does: 'Dark mix for trees',
          hold: {part: 'corner', press: [0.3, 0.6]},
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
      text: 'Tap tall evergreen trees on one side and a smaller group on the other. Add dark bushes along the bottom. Do not add highlights to the trees. Finish with a few short, light lines on the water.',
      why: 'The sky looks brighter next to very dark trees.',
      real: 'Mix a little blue and brown into black. Pure black looks flat.',
      guide: [
        {motion: 'tree', top: [190, 210], bottom: 760, width: 190},
        {motion: 'tree', top: [1080, 430], bottom: 760, width: 100},
      ],
    },
    {
      id: 'signature',
      title: 'Signature',
      brief: 'Sign in the bottom right corner.',
      fix: SIGNATURE_FIX,
      kits: [{tool: 'liner', mix: {red: 1, indian: 0.4}, amount: 1, thin: 0.9, does: 'Thinned red'}],
      text: 'The paint for this step is already thinned. Sign in the bottom right corner with the script liner.',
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
