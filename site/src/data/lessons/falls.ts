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
        ['The yellow turns green.', 'The brush carried green inward. Blend from the yellow outward only, then add pale yellow again.'],
        ['The rings stay visible.', 'Overlap each ring with the one before it. Wash the clean brush after every six crosses.'],
      ],
      kits: [
        {
          tool: 'two',
          mix: {white: 16, cad: 1, ochre: 0.6},
          amount: 0.6,
          does: 'Pale yellow for the light',
          hold: {part: 'full', press: [0.35, 0.55]},
        },
        {
          tool: 'two',
          mix: {white: 11, cad: 1, sap: 1, pblue: 0.15},
          amount: 0.6,
          does: 'Pale green around it',
          hold: {part: 'full', press: [0.45, 0.6]},
        },
        {
          tool: 'two',
          mix: {white: 4, sap: 3, prus: 1, vandyke: 0.8},
          amount: 0.6,
          does: 'Green for the edges',
          hold: {part: 'full', press: [0.45, 0.65]},
        },
        {tool: 'two', mix: CLEAN, does: 'Clean brush for blending', hold: {part: 'full', press: [0.2, 0.45]}},
      ],
      actions: [
        'Paint this whole step with short crisscross strokes, about 1.5 inches long. Reload after every six crosses.',
        'Pale yellow: cover an oval about 8 inches wide in the upper middle.',
        'Pale green: paint three overlapping rings around it.',
        'Green: paint five more rings, until the corners at the top are covered. The lower corners stay white.',
        'Clean brush: blend ring by ring from the yellow outward. Then paint pale yellow once more in the middle, and blend its edge with little pressure. Brush across the lower rings once.',
      ],
      check: 'The upper middle is pale yellow, and the green gets darker toward all sides.',
      why: 'The eye goes to the lightest place first. Here that is the place above the waterfall.',
      real: 'Work outward from the light, and wipe the brush after every ring. Dark paint in the yellow cannot be removed.',
      guide: [
        {
          motion: 'zigzag',
          along: [
            [420, 130],
            [800, 130],
          ],
        },
        {
          motion: 'zigzag',
          along: [
            [400, 215],
            [820, 215],
          ],
        },
        {
          motion: 'zigzag',
          along: [
            [420, 300],
            [800, 300],
          ],
        },
        [
          [610, 0],
          [850, 60],
          [925, 215],
          [850, 390],
          [610, 460],
        ],
        [
          [610, 0],
          [370, 60],
          [295, 215],
          [370, 390],
          [610, 460],
        ],
        [
          [700, 20],
          [1060, 60],
          [1130, 240],
          [1000, 480],
          [620, 620],
        ],
        [
          [520, 20],
          [160, 60],
          [90, 240],
          [220, 480],
          [600, 620],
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
          tool: 'round',
          mix: {white: 8, cad: 1, sap: 1.6, pblue: 0.2},
          amount: 0.7,
          does: 'Pale green for distant leaves',
          hold: {part: 'full', press: [0.4, 0.6]},
        },
        {
          tool: 'liner',
          mix: {white: 4, sap: 1, sienna: 1},
          amount: 1,
          thin: 0.6,
          does: 'Thinned grey-brown for trunks',
          hold: {part: 'full', press: [0.5, 0.7]},
        },
        {
          tool: 'round',
          mix: {white: 3, sap: 3, cad: 0.7, prus: 0.7},
          amount: 0.8,
          does: 'Green for nearer leaves',
          hold: {part: 'full', press: [0.4, 0.6]},
        },
        {tool: 'two', mix: CLEAN, does: 'Clean brush for mist', hold: {part: 'full', press: [0.35, 0.55]}},
      ],
      actions: [
        'Pale green: tap groups of leaves below the light and on both sides of it. Reload after every ten taps.',
        'Clean brush: tap lightly over the lowest leaves, until they look like mist.',
        'Script liner: draw five trunks from the top edge down to just above the middle. For a thicker trunk, paint several lines side by side. Add one or two short branches to each.',
        'Green: tap larger groups of leaves toward the left and right edges, and let some cover the outer trunks. Leave the middle open.',
      ],
      check: 'The leaves are pale near the light and darker toward the sides. The middle is still open and yellow.',
      why: 'In bright light, distant things lose contrast. Pale trunks and leaves look far away.',
      real: 'Turn the brush a little between taps, so that the marks do not all point the same way.',
      guide: [
        {
          motion: 'fill',
          top: [
            [330, 300],
            [440, 290],
            [600, 370],
            [760, 300],
            [870, 300],
          ],
          bottom: 408,
        },
        {
          motion: 'fill',
          top: [
            [20, 170],
            [150, 100],
            [330, 60],
            [400, 200],
          ],
          bottom: 380,
        },
        {
          motion: 'fill',
          top: [
            [840, 210],
            [900, 60],
            [1060, 100],
            [1190, 190],
          ],
          bottom: 380,
        },
        [
          [432, 0],
          [446, 170],
          [438, 395],
        ],
        [
          [498, 0],
          [492, 180],
          [500, 405],
        ],
        [
          [716, 0],
          [726, 200],
          [718, 405],
        ],
        [
          [764, 0],
          [756, 210],
          [764, 405],
        ],
        [
          [846, 0],
          [834, 200],
          [842, 395],
        ],
      ],
    },
    {
      id: 'pool',
      title: 'Pool',
      brief: 'Cover the lower part with level strokes, lighter above and darker below. Pull the reflected light down.',
      fix: [
        ['White shows at the sides.', 'Start each stroke outside the canvas, and overlap the rows.'],
        ['The water slopes.', 'Keep every stroke level from start to end.'],
        ['The reflected light is too strong.', 'Brush across it once more with the clean brush and little pressure.'],
      ],
      kits: [
        {
          tool: 'two',
          mix: {white: 7, pblue: 1.2, sap: 1.4, vandyke: 0.6},
          amount: 0.7,
          does: 'Blue-green for the far water',
          hold: {part: 'full', press: [0.45, 0.6]},
        },
        {
          tool: 'two',
          mix: {white: 5, prus: 3, sap: 5},
          amount: 0.7,
          does: 'Dark green for the near water',
          hold: {part: 'full', press: [0.45, 0.6]},
        },
        {
          tool: 'one',
          mix: {white: 12, cad: 1, sap: 0.6},
          amount: 0.5,
          does: 'Pale yellow-green for the reflected light',
          hold: {part: 'full', press: [0.4, 0.55], angle: 0},
        },
        {tool: 'two', mix: CLEAN, does: 'Clean brush for blending', hold: {part: 'full', press: [0.1, 0.35]}},
      ],
      actions: [
        'Blue-green: paint four or five level, overlapping rows, starting three quarters of the way down. Paint each row from the left edge to the middle, reload, then paint from the right edge to the middle.',
        'Dark green: paint the rows below them in the same way, down to the bottom edge.',
        'Clean brush: blend the border between the two colours with crisscross strokes.',
        'Pale yellow-green, angle 0°: pull straight down below the light, in strokes side by side. The strokes in the middle are the longest.',
        'Clean brush, low pressure: brush across from edge to edge. Wash the brush after every stroke.',
      ],
      check: 'The water is lighter near the top and darker near the bottom edge, with a soft pale reflection in the middle.',
      why: 'Still water reflects what is above it. Vertical strokes make the reflection, and level strokes make the surface flat.',
      real: 'Hold the brush flat and move your whole arm, not your wrist. The strokes stay level.',
      guide: [
        [
          [40, 676],
          [620, 676],
        ],
        [
          [40, 736],
          [620, 736],
        ],
        [
          [1160, 676],
          [580, 676],
        ],
        [
          [1160, 736],
          [580, 736],
        ],
        [
          [40, 806],
          [620, 806],
        ],
        [
          [40, 866],
          [620, 866],
        ],
        [
          [1160, 806],
          [580, 806],
        ],
        [
          [1160, 866],
          [580, 866],
        ],
        [
          [540, 700],
          [540, 820],
        ],
        [
          [610, 700],
          [610, 870],
        ],
        [
          [680, 700],
          [680, 820],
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
        'Set the pressure to the minimum and brush across each reflection, outward.',
      ],
      check: 'Two solid dark shapes stand on both sides of an open space 3 to 5 inches wide. Their reflections are soft.',
      why: 'The dark layer becomes the cracks and shadows of the rock. The light parts are added on top later.',
      real: 'Use firm paint without thinner for this layer. The highlights then stick to it better.',
      guide: [
        {
          motion: 'outline',
          along: [
            [0, 318],
            [70, 306],
            [150, 330],
            [230, 338],
            [300, 366],
            [370, 372],
            [430, 398],
            [500, 408],
            [508, 420],
            [515, 480],
            [515, 540],
            [478, 560],
            [492, 610],
            [474, 660],
            [440, 710],
            [400, 765],
          ],
        },
        {
          motion: 'outline',
          along: [
            [1200, 340],
            [1130, 362],
            [1050, 356],
            [960, 386],
            [880, 380],
            [810, 408],
            [750, 398],
            [690, 412],
            [682, 470],
            [688, 545],
            [728, 565],
            [718, 620],
            [740, 670],
            [772, 715],
            [815, 765],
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
        ['The water is a flat white area.', 'Leave pale blue between the white strokes, and change the pressure from stroke to stroke.'],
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
        'No. 10 knife, angle 0°: scrape the paint off between the rocks, first above the ledge, then the wider part below it. Wash the knife after every stroke.',
        'Pale blue, angle 0°: fill the same space with strokes straight down.',
        'Fan brush, Edge, angle 0°: pull white down in two parts, first from the top to the ledge, then from the ledge to the pool. Start each stroke with a small curve over the edge. Reload for each one, and press harder for some than for others.',
        'Fan brush, Corner: tap an uneven row of foam along the ledge and a mound of foam where the water lands. Reload after every ten taps.',
        'Clean brush: tap lightly along the top of the lower foam, until it looks like mist.',
      ],
      check: 'White strokes with pale blue between them fall in two parts, with solid white foam at the bottom.',
      why: 'The strokes follow the movement of the water: over the edge, then straight down.',
      real: 'Load the fan brush with plenty of firm white, and paint each stroke once. Touching it again mixes it with the blue.',
      guide: [
        [
          [524, 398],
          [519, 470],
          [517, 545],
        ],
        [
          [589, 398],
          [590, 470],
          [590, 545],
        ],
        [
          [636, 398],
          [638, 470],
          [639, 545],
        ],
        [
          [675, 398],
          [680, 470],
          [682, 545],
        ],
        [
          [500, 566],
          [493, 630],
          [490, 700],
        ],
        [
          [545, 556],
          [542, 630],
          [541, 700],
        ],
        [
          [606, 556],
          [606, 630],
          [606, 700],
        ],
        [
          [650, 560],
          [652, 630],
          [653, 700],
        ],
        [
          [698, 572],
          [704, 630],
          [706, 700],
        ],
        {
          motion: 'fill',
          top: [
            [462, 712],
            [540, 690],
            [608, 682],
            [680, 690],
            [755, 712],
          ],
          bottom: 724,
        },
      ],
    },
    {
      id: 'rocks',
      title: 'Light on the rocks',
      brief: 'Light and shadow on ledges of rock, with short knife strokes and little pressure. Then five rocks in the pool.',
      fix: [
        ['The dark cracks are gone.', 'Use less pressure, and leave dark paint between the ledges.'],
        ['The light brown turns dark.', 'The knife picked up the dark layer. Wash it and load it again more often.'],
        ['The rocks look like bricks.', 'Vary the width and the height of the ledges, and do not line them up in rows.'],
      ],
      kits: [
        {
          tool: 'k5',
          mix: {white: 4, vandyke: 1.6, ochre: 1, prus: 0.2},
          amount: 1,
          does: 'Grey-brown for the rock',
          hold: {part: ['corner', 'full'], press: [0.3, 0.4]},
        },
        {
          tool: 'k5',
          mix: {white: 11, vandyke: 0.7, ochre: 1.3},
          amount: 1,
          does: 'Light brown for the lit tops',
          hold: {part: ['corner', 'full'], press: [0.3, 0.6]},
        },
        {
          tool: 'k5',
          mix: {white: 3.5, prus: 1, vandyke: 1},
          amount: 1,
          does: 'Blue-grey for the shadow side',
          hold: {part: ['corner', 'full'], press: [0.3, 0.4]},
        },
        {tool: 'k5', mix: ROCK, amount: 1, does: 'Dark brown for the rocks in the water', hold: {part: 'corner', press: [0.9, 1]}},
      ],
      actions: [
        'Grey-brown, low pressure: paint ledges of different sizes on both rock faces, with dark gaps between them. For each one, pull short strokes down next to each other, 1 to 2 inches long. Reload for every stroke.',
        'Blue-grey: add two or three strokes on the side of each ledge that is farther from the waterfall.',
        'Light brown: add a few shorter strokes on the side that faces the waterfall. Then pull one short stroke along the top edge, sloping down toward the water.',
        'Use more light brown next to the waterfall and less toward the edges of the canvas.',
        'Dark brown, corner: paint five rocks in the pool, with short strokes down from a rounded top. Add light brown and grey-brown on the side that faces the waterfall, and blue-grey on the other side.',
      ],
      check: 'Both rock faces show separate ledges with light tops and dark cracks. The rock next to the water is the lightest.',
      why: 'The knife touches only the high points of the thick dark paint. The broken marks look like rough stone.',
      real: 'Hold the knife loosely and let it slide. If you press, it cuts into the dark layer.',
      guide: [
        [
          [8, 374],
          [86, 388],
        ],
        [
          [119, 395],
          [224, 412],
        ],
        [
          [174, 414],
          [171, 462],
        ],
        [
          [259, 410],
          [330, 420],
        ],
        [
          [360, 426],
          [452, 440],
        ],
        [
          [409, 444],
          [406, 480],
        ],
        [
          [469, 437],
          [506, 444],
        ],
        [
          [81, 511],
          [176, 526],
        ],
        [
          [131, 529],
          [128, 591],
        ],
        [
          [205, 502],
          [270, 514],
        ],
        [
          [306, 543],
          [410, 560],
        ],
        [
          [361, 562],
          [358, 608],
        ],
        [
          [433, 522],
          [484, 532],
        ],
        [
          [4, 618],
          [86, 630],
        ],
        [
          [48, 634],
          [45, 692],
        ],
        [
          [123, 637],
          [232, 654],
        ],
        [
          [181, 656],
          [177, 694],
        ],
        [
          [263, 654],
          [338, 666],
        ],
        [
          [368, 644],
          [456, 658],
        ],
        [
          [414, 662],
          [411, 704],
        ],
        [
          [48, 718],
          [150, 730],
        ],
        [
          [102, 734],
          [98, 760],
        ],
        [
          [189, 724],
          [260, 732],
        ],
        [
          [1190, 405],
          [1102, 420],
        ],
        [
          [1144, 423],
          [1147, 491],
        ],
        [
          [1072, 416],
          [996, 428],
        ],
        [
          [961, 435],
          [856, 452],
        ],
        [
          [906, 454],
          [909, 496],
        ],
        [
          [835, 442],
          [770, 452],
        ],
        [
          [747, 454],
          [696, 462],
        ],
        [
          [1176, 531],
          [1066, 548],
        ],
        [
          [1118, 550],
          [1122, 602],
        ],
        [
          [1034, 570],
          [944, 584],
        ],
        [
          [986, 588],
          [990, 636],
        ],
        [
          [919, 536],
          [848, 548],
        ],
        [
          [820, 580],
          [742, 592],
        ],
        [
          [1192, 636],
          [1116, 648],
        ],
        [
          [1080, 671],
          [966, 688],
        ],
        [
          [1020, 690],
          [1024, 734],
        ],
        [
          [932, 682],
          [852, 694],
        ],
        [
          [829, 666],
          [776, 674],
        ],
        {
          motion: 'outline',
          along: [
            [369, 766],
            [392, 705],
            [418, 691],
            [444, 688],
            [470, 691],
            [496, 705],
            [519, 766],
            [369, 766],
          ],
        },
        {
          motion: 'outline',
          along: [
            [722, 778],
            [742, 724],
            [766, 710],
            [790, 708],
            [814, 710],
            [838, 724],
            [858, 778],
            [722, 778],
          ],
        },
        {
          motion: 'outline',
          along: [
            [304, 806],
            [318, 772],
            [335, 763],
            [352, 762],
            [369, 763],
            [386, 772],
            [400, 806],
            [304, 806],
          ],
        },
        {
          motion: 'outline',
          along: [
            [634, 822],
            [651, 786],
            [670, 778],
            [690, 776],
            [710, 778],
            [729, 786],
            [746, 822],
            [634, 822],
          ],
        },
        {
          motion: 'outline',
          along: [
            [839, 826],
            [851, 798],
            [866, 791],
            [880, 790],
            [894, 791],
            [909, 798],
            [921, 826],
            [839, 826],
          ],
        },
      ],
    },
    {
      id: 'ripples',
      title: 'Ripples',
      brief: 'Draw thin, level lines at the base of the rocks and on the pool.',
      fix: [
        ['The lines look like scratches.', 'Make them shorter, and leave larger gaps between them.'],
        ['The lines slope.', 'Keep each line level. Only its middle is a little lower.'],
      ],
      kits: [
        {
          tool: 'liner',
          mix: {liquid: 6, pblue: 0.2},
          amount: 1,
          thin: 0.6,
          does: 'Thinned white for water lines',
          hold: {part: 'full', press: [0.2, 0.8]},
        },
      ],
      actions: [
        'Script liner: draw a line along the base of each rock in the pool, a little wider than the rock and slightly curved. Add a shorter line below it with less pressure.',
        'Low pressure: draw about 15 short, level lines below the waterfall. Place them closer together near the foam and farther apart toward the bottom edge.',
      ],
      check: 'Every rock in the pool has a thin line at its base, and a few pale lines cross the water.',
      why: 'The water moves outward from the place where it lands. Short level lines show this movement and keep the surface flat.',
      real: 'Thin the white until it flows like ink. Hold the liner at the end of its handle, so that the lines stay loose.',
      guide: [
        [
          [360, 768],
          [444, 773],
          [528, 768],
        ],
        [
          [714, 780],
          [790, 785],
          [866, 780],
        ],
        [
          [298, 808],
          [352, 813],
          [406, 808],
        ],
        [
          [627, 824],
          [690, 829],
          [753, 824],
        ],
        [
          [834, 828],
          [880, 833],
          [926, 828],
        ],
        [
          [570, 744],
          [610, 747],
          [650, 744],
        ],
        [
          [530, 786],
          [580, 789],
          [630, 786],
        ],
        [
          [600, 842],
          [650, 845],
          [700, 842],
        ],
        [
          [540, 868],
          [580, 871],
          [620, 868],
        ],
      ],
    },
    {
      id: 'tree',
      title: 'Near tree',
      brief: 'Paint a thick dark trunk on the left rock, with two branches. Then add bark and leaves.',
      fix: [
        ['The trunk looks like a post.', 'Make it wider at the base, and let it bend a little.'],
        ['The leaves hide the light.', 'Keep them to the top left. The middle of the canvas stays open.'],
      ],
      kits: [
        {
          tool: 'liner',
          mix: {vandyke: 4, black: 1, sap: 1, white: 0.6},
          amount: 1,
          thin: 0.8,
          does: 'Thinned dark brown for the trunk',
          hold: {part: 'full', press: [0.6, 0.9]},
        },
        {
          tool: 'liner',
          mix: {white: 4, sienna: 2},
          amount: 1,
          thin: 0.9,
          does: 'Thinned light brown for the bark',
          hold: {part: 'full', press: [0.3, 0.7]},
        },
        {tool: 'round', mix: DARK_TREE, amount: 1, does: 'Dark mix for leaves', hold: {part: 'full', press: [0.5, 0.7]}},
        {
          tool: 'round',
          mix: {cad: 3, sap: 2, white: 1},
          amount: 1,
          thin: 0.6,
          does: 'Yellow-green for lit leaves',
          hold: {part: 'full', press: [0.4, 0.6]},
        },
      ],
      actions: [
        'Dark brown, script liner: draw lines from the top of the left rock up to the top edge, close together, until the trunk is about 1 inch wide. Make the base a little wider.',
        'Draw one long branch to the right and one to the left in the same way. They get thinner toward the end.',
        'Light brown: add short, broken vertical lines on the right side of the trunk.',
        'Dark mix, round brush: tap groups of leaves along the top edge and at the ends of the branches. Reload after every ten taps.',
        'Yellow-green: tap the upper part of each group, and leave its lower edge dark.',
      ],
      check: 'A dark tree stands in front of the pale trees, with light on the right side of its trunk.',
      why: 'A dark, large shape in front makes the pale trees behind it look farther away.',
      real: 'Paint the trunk with thinned paint, because thick paint does not stick to the wet background. Load the liner often.',
      guide: [
        [
          [150, 350],
          [158, 280],
          [150, 190],
          [164, 90],
          [158, 5],
        ],
        [
          [156, 170],
          [210, 120],
          [262, 96],
          [320, 40],
        ],
        [
          [156, 220],
          [104, 170],
          [70, 110],
          [20, 80],
        ],
        {
          motion: 'fill',
          top: [
            [0, 10],
            [90, 4],
            [240, 4],
            [400, 4],
          ],
          bottom: 70,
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
        'Dark mix: tap a row of bushes along the top edge of each rock face and over the base of the near tree, down to the edge of the waterfall. Reload after every 12 taps.',
        'Dark mix: fill both lower corners with two larger bushes each.',
        'Yellow-green: tap the side of each bush that faces the light, about 15 taps. Leave its lower edge dark. Reload after every six taps.',
        'Use orange for one or two bushes on each side.',
      ],
      check: 'Bushes cover the top of the rocks, and dark gaps separate them. The waterfall is the lightest place.',
      why: 'The dark corners and bushes form a frame around the light, so the waterfall looks brighter.',
      real: 'Push the brush straight in and lift it. The bristles bend and make the shape of the leaves.',
      guide: [
        {
          motion: 'fill',
          top: [
            [0, 275],
            [150, 300],
            [260, 310],
            [350, 346],
            [430, 372],
            [512, 404],
          ],
          bottom: 424,
        },
        {
          motion: 'fill',
          top: [
            [676, 410],
            [770, 384],
            [850, 362],
            [945, 352],
            [1050, 328],
            [1200, 310],
          ],
          bottom: 420,
        },
        {
          motion: 'fill',
          top: [
            [0, 772],
            [110, 790],
            [200, 842],
            [310, 895],
          ],
          bottom: 896,
        },
        {
          motion: 'fill',
          top: [
            [895, 895],
            [1010, 850],
            [1090, 790],
            [1200, 765],
          ],
          bottom: 896,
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
