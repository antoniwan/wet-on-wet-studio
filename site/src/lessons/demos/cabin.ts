import type {Point} from '../../data/lessons/common.ts';
import {band, blendUp, evergreen, type Demo, type DemoScript} from '../demo.ts';

const SLOPE = Math.atan2(70, 65); // of the roof

/** A row of trees far away: taps stacked from `base` up to a height that varies. */
function farTrees(D: Demo, kit: number, base: number, low: number, high: number, phase: number) {
  D.kit(kit);
  let n = 0;
  for (let x = -10; x < 1220; x += 9) {
    const wave = 0.5 + 0.5 * Math.sin(x * 0.07 + phase) * Math.sin(x * 0.019 + phase * 2),
      top = base - low - (high - low) * wave - D.random() * 14;
    for (let y = base; y > top; y -= 16) D.dab(x, y, 0.5, {angle: Math.PI / 2 + D.jitter(0.12), part: 'corner'});
    if (n++ % 8 === 7) D.reload();
  }
}

/* What each step of Winter cabin paints, by step id. D.kit(0) is the first kit of that step in data/lessons/cabin.ts. */
export const cabinDemos: Record<string, DemoScript> = {
  sky(D) {
    for (const y of [500, 430, 360]) band(D, 0, y, 36, 0.5);
    for (const y of [285, 215, 140, 65, 0]) band(D, 1, y, 40, 0.5);
    blendUp(D, 2, 460);
  },
  woods(D) {
    farTrees(D, 0, 560, 70, 170, 0.6);
    D.kit(2);
    for (let x = 0; x < 1220; x += 30) D.dab(x, 540 + D.jitter(10), 0.5, {angle: D.jitter(0.8)});
    farTrees(D, 1, 575, 20, 85, 2.4);
    for (let row = 0; row < 2; row++) {
      D.kit(2);
      for (let x = 0; x < 1220; x += 28) D.dab(x, 572 - row * 16 + D.jitter(6), 0.5, {angle: D.jitter(0.8)});
    }
  },
  evergreens(D) {
    const trees: [x: number, top: number, bot: number, w: number][] = [
      [262, 300, 590, 60],
      [60, 210, 620, 84],
      [160, 120, 625, 96],
      [1010, 330, 590, 56],
      [1090, 190, 620, 88],
      [1180, 280, 620, 70],
    ];
    for (const [x, top, bot, w] of trees) {
      evergreen(D, x, top, bot, w);
      D.kit(2);
      let n = 0;
      for (let y = top + 24; y < bot; y += 17) {
        const s = 6 + (w * (y - top)) / (bot - top);
        for (let q = -s; q <= s; q += 24) {
          if (D.random() < 0.35) continue;
          D.dab(x + q + D.jitter(5), y + Math.abs(q) * 0.2 - 4, 0.45, {angle: (q / s) * 0.4, part: 'corner'});
          if (n++ % 9 === 8) D.reload();
        }
      }
    }
  },
  walls(D) {
    // remove the wet paint first, so that the wood stays dark. Under the gable, start higher
    for (let x = 583; x <= 885; x += 40) {
      D.kit(0);
      D.line(
        [
          [x, x === 623 ? 470 : 512],
          [x, 618],
        ],
        0.9,
        {angle: 0},
      );
    }
    D.kit(1);
    for (let x = 712; x <= 880; x += 21) {
      D.line(
        [
          [x, 498],
          [x, 622],
        ],
        1,
        {angle: 0},
      );
      D.reload();
    }
    for (let x = 572; x <= 688; x += 6) {
      const top = 436 + Math.abs(x - 625) * 1.08;
      D.line(
        [
          [x, top],
          [x, 622],
        ],
        1,
        {angle: x < 625 ? -SLOPE : SLOPE, part: 'corner'},
      );
      if (x % 3 === 0) D.reload();
    }
    D.reload();
    // boards
    for (let y = 516; y < 612; y += 13) {
      D.kit(2);
      for (let x = 724; x <= 880; x += 40) D.dab(x, y, 0.7, {angle: 0});
      for (let x = 595; x <= 665; x += 46) D.dab(x, y + 2, 0.7, {angle: 0});
    }
  },
  roof(D) {
    D.kit(0);
    D.line(
      [
        [660, 464],
        [880, 464],
      ],
      1,
      {angle: SLOPE},
    );
    D.reload();
    D.line(
      [
        [655, 464],
        [880, 464],
      ],
      0.8,
      {angle: SLOPE},
    );
    D.kit(1);
    for (const [x, y] of [
      [606, 454],
      [577, 485],
    ]) {
      D.line(
        [
          [x, y - 4],
          [x, y + 6],
        ],
        1,
        {angle: -SLOPE},
      );
      D.reload();
    }
    D.kit(2);
    D.line(
      [
        [625, 545],
        [625, 618],
      ],
      1,
      {angle: 0, part: 'corner'},
    );
    D.kit(3);
    for (const x of [760, 830]) {
      D.line(
        [
          [x, 536],
          [x, 566],
        ],
        1,
        {angle: 0, part: 'corner'},
      );
      D.reload();
    }
  },
  snow(D) {
    const mound = (k: number, pts: Point[], press: number) => {
      D.kit(k);
      D.line(pts, press);
    };
    // level strokes for the shadow colour, from each side toward the path
    for (let y = 650; y < 920; y += 24) {
      mound(
        0,
        [
          [-30, y + 6],
          [300, y - 6 + D.jitter(8)],
          [660, y + 10],
        ],
        0.45,
      );
      mound(
        0,
        [
          [1230, y + 6],
          [900, y - 4 + D.jitter(8)],
          [560, y + 12],
        ],
        0.45,
      );
    }
    // the base of the trees and of the cabin disappears in a bank of snow
    D.kit(1);
    let n = 0;
    for (let row = 0; row < 3; row++)
      for (let x = -10; x < 1220; x += 17) {
        if (x > 596 && x < 654) continue;
        D.dab(x + D.jitter(5), 606 + row * 16 + 8 * Math.sin(x * 0.017) + D.jitter(4), 0.7, {angle: D.jitter(0.3)});
        if (n++ % 9 === 8) D.reload();
      }
    // soften the lower side of the bank
    for (let x = 30; x < 1200; x += 60) {
      if (x > 550 && x < 700) continue;
      D.kit(2);
      D.line(
        [
          [x, 636],
          [x + D.jitter(8), 700],
        ],
        0.3,
        {angle: 0},
      );
    }
    // lit banks: each one ends at the path, which stays in the shadow colour
    for (const [x0, x1, y, h, rows] of [
      [-30, 585, 654, 8, 2],
      [1230, 672, 654, 8, 2],
      [-30, 540, 706, 24, 3],
      [1230, 700, 712, 22, 3],
      [-30, 470, 788, 34, 3],
      [1230, 700, 800, 34, 3],
      [-30, 380, 874, 30, 2],
      [1230, 640, 884, 30, 2],
    ])
      for (let r = 0; r < rows; r++) {
        const p: Point[] = [];
        for (let t = 0; t <= 1.001; t += 0.125)
          p.push([x0 + (x1 - x0) * (1 - r * 0.12) * t, y + r * 15 - h * Math.sin(t * Math.PI) + 12 * t]);
        mound(1, p, 0.5 - r * 0.12);
      }
  },
  bareTree(D) {
    D.kit(0);
    D.line(
      [
        [437, 668],
        [441, 570],
        [435, 490],
      ],
      0.6,
      {angle: 0},
    );
    D.line(
      [
        [440, 668],
        [442, 590],
      ],
      0.6,
      {angle: 0},
    );
    const branch = (x: number, y: number, a: number, l: number, press: number) => {
      const bend = D.jitter(0.25),
        x1 = x + Math.sin(a) * l * 0.5,
        y1 = y - Math.cos(a) * l * 0.5,
        x2 = x1 + Math.sin(a + bend) * l * 0.5,
        y2 = y1 - Math.cos(a + bend) * l * 0.5;
      D.reload();
      D.line(
        [
          [x, y],
          [x1, y1],
          [x2, y2],
        ],
        press,
      );
      if (l < 20) return;
      branch(x2, y2, a + bend + 0.3 + D.random() * 0.25, l * (0.62 + D.random() * 0.18), press * 0.8);
      branch(x2, y2, a + bend - 0.3 - D.random() * 0.25, l * (0.62 + D.random() * 0.18), press * 0.8);
    };
    D.kit(1);
    for (const [y, a, l] of [
      [492, 0.05, 84],
      [500, -0.4, 70],
      [516, 0.55, 66],
      [540, -0.8, 54],
      [556, 0.8, 44],
    ])
      branch(437, y, a, l, 0.9);
    // snow covers its base
    D.kit(2);
    for (let i = 0; i < 9; i++) D.dab(416 + i * 6, 668 + D.jitter(3), 0.6, {angle: D.jitter(0.3)});
  },
  fence(D) {
    const posts: [x: number, y: number, h: number][] = [
      [395, 690, 52],
      [310, 722, 68],
      [200, 764, 90],
      [60, 822, 120],
    ];
    for (const [x, y, h] of posts) {
      D.kit(0);
      D.line(
        [
          [x, y - h],
          [x + 2, y],
        ],
        0.7,
        {angle: 0},
      );
      D.line(
        [
          [x, y - h],
          [x + 2, y],
        ],
        0.7,
        {angle: 0},
      );
    }
    D.kit(1);
    for (const f of [0.3, 0.62])
      for (let i = 1; i < posts.length; i++) {
        // from one post to the next, `f` of the way down, hanging a little
        const [[x0, y0], [x1, y1]] = [posts[i - 1], posts[i]].map(([x, y, h]) => [x, y - h * (1 - f)]),
          p: Point[] = [];
        for (let t = 0; t <= 1.001; t += 0.1) p.push([x0 + (x1 - x0) * t, y0 + (y1 - y0) * t + Math.sin(t * Math.PI) * 6]);
        D.line(p, 0.6);
        D.reload();
      }
    for (const [x, y, h] of posts) {
      D.kit(2);
      D.line(
        [
          [x, y - h - 5],
          [x, y - h + 4],
        ],
        0.9,
        {angle: 0, part: 'corner'},
      );
    }
  },
};
