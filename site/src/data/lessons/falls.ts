import type {Mix} from '../paints.ts';
import {CLEAN, COAT, DARK_TREE, SIGNATURE_FIX, type Lesson} from './common.ts';

const ROCK: Mix = {vandyke: 4, black: 0.5, prus: 0.5, white: 1.5};

export const falls: Lesson = {
  id: 'falls',
  name: 'Forest waterfall',
  image: 'images/falls.jpg',
  steps: [
    COAT,
    {
      id: 'light',
      title: 'Light in the forest',
      brief: 'Pale yellow in the upper middle, then rings of green that get darker toward the edges.',
      fix: [
        ['The yellow turns green.', 'The brush carried green inward. Wash it, and blend from the yellow outward only.'],
        ['The rings stay visible.', 'Overlap each ring with the one before it, and wash the brush after every ring.'],
      ],
      kits: [
        {tool: 'two', mix: {white: 14, cad: 2}, amount: 0.6, does: 'Pale yellow for the light', hold: {part: 'full', press: [0.35, 0.55]}},
        {
          tool: 'two',
          mix: {white: 9, cad: 2, sap: 1.5},
          amount: 0.6,
          does: 'Yellow-green around it',
          hold: {part: 'full', press: [0.45, 0.6]},
        },
        {
          tool: 'two',
          mix: {white: 4, sap: 3, prus: 0.7, vandyke: 0.7},
          amount: 0.6,
          does: 'Green for the edges',
          hold: {part: 'full', press: [0.45, 0.65]},
        },
        {tool: 'two', mix: CLEAN, does: 'Clean brush for blending', hold: {part: 'full', press: [0.25, 0.45]}},
      ],
      actions: [
        'Pale yellow: fill an area about 9 inches wide in the upper middle with crisscross strokes.',
        'Yellow-green: paint two overlapping rings around it. Paint the right half of each ring, reload, then paint the left half.',
        'Green: paint five more rings in the same way, until the corners at the top are covered. The lower corners stay white.',
        'Clean brush: blend ring by ring from the yellow outward with crisscross strokes, and wash the brush for each half ring. Then blend once more with light strokes along the rings.',
      ],
      check: 'The upper middle is pale yellow, and the green gets darker toward all sides.',
      why: 'The eye goes to the lightest place first. Here that is the place above the waterfall.',
      real: 'Work outward from the light, and wipe the brush after every ring. Dark paint in the yellow cannot be removed.',
      guide: [
        {
          motion: 'zigzag',
          along: [
            [400, 200],
            [800, 200],
          ],
        },
        {
          motion: 'zigzag',
          along: [
            [400, 300],
            [800, 300],
          ],
        },
        [
          [600, 20],
          [810, 87],
          [890, 250],
          [810, 413],
          [600, 480],
        ],
        [
          [600, 20],
          [390, 87],
          [310, 250],
          [390, 413],
          [600, 480],
        ],
        [
          [600, 0],
          [950, 100],
          [1100, 250],
          [950, 522],
          [600, 635],
        ],
        [
          [600, 0],
          [250, 100],
          [100, 250],
          [250, 522],
          [600, 635],
        ],
      ],
    },
    {
      id: 'woods',
      title: 'Trees in the light',
      brief: 'Tap pale leaves near the light, draw thin trunks, then tap darker leaves toward the sides.',
      fix: [
        ['The leaves look like dots.', 'Tap closer together, so that the marks join into groups.'],
        ['The trunks look too strong.', 'Mix in more white. Trunks near the light are pale.'],
      ],
      kits: [
        {
          tool: 'one',
          mix: {white: 9, cad: 2, sap: 2},
          amount: 0.7,
          does: 'Pale green for leaves near the light',
          hold: {part: 'corner', press: [0.4, 0.6], angle: 90},
        },
        {
          tool: 'liner',
          mix: {white: 4, sap: 2, vandyke: 2},
          amount: 1,
          thin: 0.6,
          does: 'Thinned brown for trunks',
          hold: {part: 'full', press: [0.5, 0.7]},
        },
        {
          tool: 'one',
          mix: {white: 3, sap: 3, cad: 1, prus: 0.5},
          amount: 0.8,
          does: 'Green for leaves at the sides',
          hold: {part: 'corner', press: [0.4, 0.6], angle: 90},
        },
        {tool: 'two', mix: CLEAN, does: 'Clean brush to soften the base', hold: {part: 'full', press: [0.4, 0.6]}},
      ],
      actions: [
        'Pale green, corner, angle 90°: tap groups of leaves below the light and on both sides of it. Reload after every 12 taps.',
        'Script liner: draw four trunks on each side, from the top edge down to just above the middle. Paint two or more lines next to each other for the outer trunks, so that they are thicker.',
        'Clean brush: tap along the base of the trunks to soften it.',
        'Green, corner: tap larger groups of leaves toward the left and right edges, and a few over the trunks at the top. Leave gaps between the groups.',
      ],
      check: 'The leaves are pale near the light and darker toward the sides. The middle is still open and yellow.',
      why: 'In bright light, distant things lose contrast. Pale trunks and leaves look far away.',
      real: 'Turn the brush a little between taps, so that the marks do not all point the same way.',
      guide: [
        {
          motion: 'fill',
          top: [
            [320, 300],
            [420, 250],
            [520, 340],
            [680, 340],
            [780, 250],
            [880, 300],
          ],
          bottom: 410,
        },
        {
          motion: 'fill',
          top: [
            [20, 150],
            [150, 240],
            [320, 270],
          ],
          bottom: 400,
        },
        {
          motion: 'fill',
          top: [
            [890, 270],
            [1050, 240],
            [1190, 150],
          ],
          bottom: 400,
        },
        [
          [328, 0],
          [318, 230],
          [315, 430],
        ],
        [
          [526, 0],
          [526, 230],
          [528, 430],
        ],
        [
          [690, 0],
          [690, 230],
          [687, 430],
        ],
        [
          [896, 0],
          [905, 230],
          [908, 430],
        ],
      ],
    },
    {
      id: 'pool',
      title: 'Pool',
      brief: 'Cover the lower part of the canvas with level strokes of blue-green.',
      fix: [
        ['White shows at the sides.', 'Start each stroke outside the canvas, and overlap the rows.'],
        ['The water slopes.', 'Keep every stroke level from start to end.'],
      ],
      kits: [
        {
          tool: 'two',
          mix: {white: 7, pblue: 1.5, sap: 1, vandyke: 0.8},
          amount: 0.7,
          does: 'Blue-green for the water',
          hold: {part: 'full', press: [0.45, 0.6]},
        },
        {tool: 'two', mix: CLEAN, does: 'Clean brush for blending', hold: {part: 'full', press: [0.2, 0.35]}},
      ],
      actions: [
        'Blue-green: paint level, overlapping rows from a little more than two thirds of the way down to the bottom edge. Paint each row from the left edge to the middle, reload, then paint from the right edge to the middle.',
        'Clean brush: blend with long, light strokes from edge to edge. Wash the brush after every stroke.',
      ],
      check: 'The lower quarter is an even blue-green, and no white is left on the canvas.',
      why: 'Paint the water before the rocks. The rocks then get a clean edge where they stand in it.',
      real: 'Hold the brush flat and move your whole arm, not your wrist. The strokes stay level.',
      guide: [
        [
          [40, 660],
          [620, 660],
        ],
        [
          [1160, 660],
          [580, 660],
        ],
        [
          [40, 740],
          [620, 740],
        ],
        [
          [1160, 740],
          [580, 740],
        ],
        [
          [40, 820],
          [620, 820],
        ],
        [
          [1160, 820],
          [580, 820],
        ],
        [
          [40, 880],
          [620, 880],
        ],
        [
          [1160, 880],
          [580, 880],
        ],
      ],
    },
    {
      id: 'cliff',
      title: 'Rock faces',
      brief: 'Pull dark brown down on both sides with the knife. Leave the middle open for the water.',
      fix: [
        ['The background shows through.', 'Load the knife again after every three strokes, and overlap them.'],
        ['The top edge is a straight line.', 'Start each stroke a little higher or lower than the one before it.'],
      ],
      kits: [
        {tool: 'k5', mix: ROCK, amount: 1, does: 'Dark brown for the rock', hold: {part: ['full', 'corner'], press: [0.9, 1]}},
        {tool: 'two', mix: CLEAN, does: 'Clean brush for the reflection', hold: {part: 'full', press: [0.1, 0.4]}},
      ],
      actions: [
        'Knife, full: start at the uneven guide line and pull short strokes down, side by side without gaps. Work in rows, each one overlapping the row above, down to the water. Reload after every three strokes.',
        'Change to Corner along the top edge and along the open middle, so that both edges stay uneven.',
        'Clean 2-inch brush, angle 0°: pull the lower edge of the rock straight down into the water, about 1.5 inches. Wash the brush after every stroke.',
        'Set the pressure to the minimum and brush twice across each reflection, outward.',
      ],
      check: 'Two solid dark shapes stand on both sides of an open space about 4 inches wide. Their reflections are soft.',
      why: 'The dark layer becomes the cracks and shadows of the rock. The light parts are added on top later.',
      real: 'Use firm paint without thinner for this layer. The highlights then stick to it better.',
      guide: [
        {
          motion: 'outline',
          along: [
            [0, 372],
            [60, 356],
            [130, 372],
            [170, 400],
            [240, 390],
            [300, 408],
            [345, 428],
            [400, 420],
            [450, 432],
            [486, 452],
            [502, 520],
            [484, 570],
            [492, 620],
            [470, 670],
            [440, 765],
          ],
        },
        {
          motion: 'outline',
          along: [
            [1206, 372],
            [1146, 356],
            [1076, 372],
            [1036, 400],
            [966, 390],
            [906, 408],
            [861, 428],
            [806, 420],
            [756, 432],
            [720, 452],
            [704, 520],
            [722, 570],
            [714, 620],
            [736, 670],
            [766, 765],
          ],
        },
      ],
    },
    {
      id: 'water',
      title: 'Waterfall',
      brief: 'Scrape the open space clean, lay pale blue, then pull white down with the fan brush.',
      fix: [
        ['The water turns green or brown.', 'The brush touched the background or the rock. Wash it and load white again for every stroke.'],
        ['The water is a flat white area.', 'Leave narrow pale blue lines between the white strokes.'],
        ['The foam looks like a row of dots.', 'Tap closer together, and soften the top of the foam with a clean brush.'],
      ],
      kits: [
        {tool: 'k10', mix: CLEAN, does: 'Clean knife to remove paint', hold: {part: 'full', press: [0.9, 1], angle: 0}},
        {
          tool: 'one',
          mix: {white: 14, pblue: 1, vandyke: 0.5},
          amount: 1,
          does: 'Pale blue for the water in shadow',
          hold: {part: 'full', press: [0.4, 0.6], angle: 0},
        },
        {
          tool: 'fan',
          mix: {white: 1},
          amount: 1.2,
          does: 'White for the falling water and foam',
          hold: {part: ['edge', 'corner'], press: [0.3, 0.6], angle: 0},
        },
        {tool: 'two', mix: CLEAN, does: 'Clean brush for mist', hold: {part: 'full', press: [0.3, 0.5]}},
      ],
      actions: [
        'No. 10 knife, angle 0°: scrape the paint off between the rocks, from the top of the waterfall down to the water. Wash the knife after every stroke.',
        'Pale blue, angle 0°: fill the same space with strokes straight down.',
        'Fan brush, Edge, angle 0°: pull white down in two parts, first from the top to a ledge halfway, then from the ledge to the pool. Start each stroke with a small curve over the edge, and reload for each one.',
        'Fan brush, Corner: tap a row of foam along the ledge and a thicker row where the water lands. Reload after every ten taps.',
        'Clean brush: tap lightly along the top of the lower foam. Then add three level white lines on the pool with the edge of the fan brush.',
      ],
      check: 'White strokes with pale blue between them fall in two parts, with solid white foam at the bottom.',
      why: 'The strokes follow the movement of the water: over the edge, then straight down.',
      real: 'Load the fan brush with plenty of firm white, and paint each stroke once. Touching it again mixes it with the blue.',
      guide: [
        [
          [522, 402],
          [518, 470],
          [514, 545],
        ],
        [
          [574, 402],
          [572, 470],
          [570, 545],
        ],
        [
          [626, 402],
          [628, 470],
          [630, 545],
        ],
        [
          [678, 402],
          [682, 470],
          [687, 545],
        ],
        [
          [500, 562],
          [494, 630],
          [489, 698],
        ],
        [
          [575, 562],
          [572, 630],
          [570, 698],
        ],
        [
          [650, 562],
          [654, 630],
          [657, 698],
        ],
        [
          [700, 562],
          [706, 630],
          [711, 698],
        ],
        {
          motion: 'fill',
          top: [
            [480, 692],
            [735, 692],
          ],
          bottom: 716,
        },
      ],
    },
    {
      id: 'rocks',
      title: 'Light on the rocks',
      brief: 'Short knife strokes with little pressure on the rock faces. Then four rocks in the pool.',
      fix: [
        ['The dark cracks are gone.', 'Use less pressure, and leave dark paint between the groups of strokes.'],
        ['The light brown turns dark.', 'The knife picked up the dark layer. Wash it and load it again more often.'],
        ['The rocks float on the water.', 'Add the level water line directly at the base of each rock.'],
      ],
      kits: [
        {
          tool: 'k5',
          mix: {white: 9, vandyke: 1, ochre: 1.5},
          amount: 1,
          does: 'Light brown for lit rock',
          hold: {part: ['full', 'corner'], press: [0.3, 0.45]},
        },
        {
          tool: 'k5',
          mix: {white: 7, prus: 1, vandyke: 1},
          amount: 1,
          does: 'Blue-grey for the shadow side',
          hold: {part: ['full', 'corner'], press: [0.3, 0.45]},
        },
        {tool: 'k5', mix: ROCK, amount: 1, does: 'Dark brown for the rocks in the pool', hold: {part: 'corner', press: [0.9, 1]}},
        {
          tool: 'k5',
          mix: {liquid: 1},
          amount: 0.7,
          thin: 0.8,
          does: 'Liquid white for water lines',
          hold: {part: 'full', press: [0.5, 0.7], angle: 0},
        },
      ],
      actions: [
        'Light brown, low pressure: pull groups of two or three short strokes down on both rock faces, about 1 inch long. Place the groups in uneven rows, with dark gaps between them. Reload for every stroke.',
        'Blue-grey: add one stroke on the side of each group that is farther from the waterfall.',
        'Dark brown, corner: paint two rocks at the foot of the rock faces and two smaller ones in the pool. Pull short strokes down from a rounded top.',
        'Add three light brown strokes to the side of each rock that faces the waterfall, and one blue-grey stroke to the other side.',
        'Liquid white, angle 0°: draw one level line at the base of each rock.',
      ],
      check: 'Light and dark show on both rock faces, and every rock in the pool has a level line at its base.',
      why: 'The knife touches only the high points of the thick dark paint. The broken marks look like rough stone.',
      real: 'Hold the knife loosely and let it slide. If you press, it cuts into the dark layer.',
      guide: [
        [
          [60, 440],
          [66, 480],
        ],
        [
          [180, 450],
          [186, 490],
        ],
        [
          [300, 470],
          [306, 510],
        ],
        [
          [420, 480],
          [426, 520],
        ],
        [
          [120, 560],
          [126, 600],
        ],
        [
          [260, 580],
          [266, 620],
        ],
        [
          [400, 590],
          [406, 630],
        ],
        [
          [60, 670],
          [66, 710],
        ],
        [
          [200, 680],
          [206, 720],
        ],
        [
          [340, 690],
          [346, 730],
        ],
        [
          [1146, 440],
          [1140, 480],
        ],
        [
          [1026, 450],
          [1020, 490],
        ],
        [
          [906, 470],
          [900, 510],
        ],
        [
          [786, 480],
          [780, 520],
        ],
        [
          [1086, 560],
          [1080, 600],
        ],
        [
          [946, 580],
          [940, 620],
        ],
        [
          [806, 590],
          [800, 630],
        ],
        [
          [1146, 670],
          [1140, 710],
        ],
        [
          [1006, 680],
          [1000, 720],
        ],
        [
          [866, 690],
          [860, 730],
        ],
        {
          motion: 'outline',
          along: [
            [392, 742],
            [416, 711],
            [440, 701],
            [464, 701],
            [488, 711],
            [512, 742],
            [512, 762],
            [392, 762],
            [392, 742],
          ],
        },
        {
          motion: 'outline',
          along: [
            [699, 749],
            [725, 715],
            [751, 705],
            [777, 705],
            [803, 715],
            [829, 749],
            [829, 770],
            [699, 770],
            [699, 748],
          ],
        },
        {
          motion: 'outline',
          along: [
            [506, 814],
            [530, 791],
            [554, 784],
            [578, 784],
            [602, 791],
            [626, 814],
            [626, 828],
            [506, 828],
            [506, 813],
          ],
        },
        {
          motion: 'outline',
          along: [
            [652, 848],
            [667, 833],
            [682, 828],
            [697, 828],
            [712, 833],
            [728, 848],
            [728, 858],
            [652, 858],
            [652, 848],
          ],
        },
      ],
    },
    {
      id: 'leaves',
      title: 'Bushes',
      brief: 'Tap dark bushes on top of the rocks and in the lower corners. Then highlight each one.',
      fix: [
        [
          'The highlights sink into the dark paint.',
          'Wash the brush, use the thinned mix and less pressure, and reload after every five taps.',
        ],
        ['All bushes run together.', 'Leave a dark gap between them, and highlight only the top of each one.'],
      ],
      kits: [
        {tool: 'round', mix: DARK_TREE, amount: 1, does: 'Dark mix for the first layer', hold: {part: 'full', press: [0.7, 0.9]}},
        {
          tool: 'round',
          mix: {cad: 3, sap: 1.5, white: 1},
          amount: 1,
          thin: 0.6,
          does: 'Yellow-green highlights',
          hold: {part: 'full', press: [0.4, 0.6]},
        },
        {
          tool: 'round',
          mix: {indian: 2, ochre: 1, red: 0.7, white: 0.5},
          amount: 1,
          thin: 0.6,
          does: 'Orange highlights',
          hold: {part: 'full', press: [0.4, 0.6]},
        },
      ],
      actions: [
        'Dark mix: tap a row of bushes along the top edge of each rock face, down to the edge of the waterfall. Reload after every 12 taps.',
        'Dark mix: fill both lower corners with two larger bushes each.',
        'Yellow-green: tap the top of one bush, about 20 taps, then start the next. Leave its lower edge dark. Reload after every five taps.',
        'Use orange for two bushes on each side.',
      ],
      check: 'Bushes cover the top of the rocks, and dark gaps separate them. The waterfall is the lightest place.',
      why: 'The dark corners and bushes form a frame around the light, so the waterfall looks brighter.',
      real: 'Push the brush straight in and lift it. The bristles bend and make the shape of the leaves.',
      guide: [
        {
          motion: 'fill',
          top: [
            [0, 320],
            [130, 345],
            [280, 360],
            [400, 385],
            [485, 425],
          ],
          bottom: 440,
        },
        {
          motion: 'fill',
          top: [
            [722, 425],
            [800, 380],
            [930, 345],
            [1080, 325],
            [1200, 300],
          ],
          bottom: 430,
        },
        {
          motion: 'fill',
          top: [
            [0, 750],
            [130, 760],
            [220, 830],
            [350, 870],
          ],
          bottom: 892,
        },
        {
          motion: 'fill',
          top: [
            [850, 875],
            [985, 835],
            [1070, 765],
            [1200, 750],
          ],
          bottom: 892,
        },
      ],
    },
    {
      id: 'signature',
      title: 'Signature',
      brief: 'Sign at the bottom edge, left of the centre.',
      fix: SIGNATURE_FIX,
      kits: [{tool: 'liner', mix: {red: 1}, amount: 1, thin: 0.9, does: 'Thinned red'}],
      actions: [
        'The paint for this step is already thinned. Sign near the bottom edge, on the water left of the centre, with the script liner.',
      ],
      why: 'The corners are full of dark leaves. On the water, the thin red line can be read.',
      real: 'Thin bright red with paint thinner until it flows like ink. If the line skips, add more thinner.',
      guide: [
        [
          [400, 878],
          [560, 878],
        ],
      ],
    },
  ],
};
