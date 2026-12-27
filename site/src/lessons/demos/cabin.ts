import type {Point} from '../../data/lessons/common.ts';
import {crossSky, evergreen, taper, wisp, type Demo, type DemoScript} from '../demo.ts';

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
    // the light is low, behind the cabin
    crossSky(D, 480, 3, 4, (x, y) => Math.floor(((500 - y) / 500 + Math.abs(x - 780) / 2600 + 0.05 * Math.sin(x / 130)) * 4.2 - 0.35));
    // long thin clouds, lit from below
    const C: [x: number, y: number, half: number, high: number, rise: number][] = [
      [820, 306, 250, 15, 16],
      [520, 250, 190, 12, 14],
      [1030, 214, 170, 12, 14],
      [340, 336, 170, 9, 8],
      [720, 158, 140, 9, 12],
      [900, 376, 170, 8, 4],
    ];
    for (const c of C)
      for (const [dx, dy, m] of [
        [0, 0, 1],
        [-c[2] * 0.25, 9, 0.6],
        [c[2] * 0.2, -9, 0.5],
      ]) {
        D.kit(3);
        wisp(D, c[0] + dx, c[1] + dy, c[2] * m, c[3], c[4] * m, 0.3);
      }
    for (const [x, y, half, , rise] of C) {
      D.kit(4);
      D.line(
        [
          [x - half * 1.1, y + rise + 6],
          [x, y + 4],
          [x + half * 1.1, y - rise + 2],
        ],
        0.3,
      );
    }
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
    // light on the logs: thin lines, broken where the liner skips
    for (let y = 514; y < 616; y += 12) {
      for (const [x0, x1, dy] of [
        [703, 888, 0],
        [572, 676, 2],
      ]) {
        D.kit(2);
        D.line(
          [
            [x0, y + dy],
            [(x0 + x1) / 2, y + dy + D.jitter(1.2)],
            [x1, y + dy],
          ],
          0.25 + 0.2 * D.random(),
        );
      }
    }
  },
  roof(D) {
    // the chimney stands behind the roof
    for (const x of [796, 808]) {
      D.kit(2);
      D.line(
        [
          [x, 392],
          [x, 440],
        ],
        1,
        {angle: 0, part: 'corner'},
      );
    }
    D.kit(1);
    D.line(
      [
        [802, 386],
        [802, 394],
      ],
      1,
      {angle: 0},
    );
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
    for (const x of [752, 764, 828, 840]) {
      D.line(
        [
          [x, 536],
          [x, 570],
        ],
        1,
        {angle: 0, part: 'corner'},
      );
      D.reload();
    }
    for (const x of [758, 834]) {
      D.kit(4);
      D.line(
        [
          [x, 536],
          [x, 571],
        ],
        0.6,
      );
      D.line(
        [
          [x - 14, 552],
          [x + 14, 552],
        ],
        0.6,
      );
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
        D.dab(x + D.jitter(5), 606 + row * 16 + 8 * Math.sin(x * 0.017) + D.jitter(4), 0.6, {angle: D.jitter(0.9)});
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
        if (r === rows - 1)
          mound(
            2,
            p.map(([x, y]) => [x, y + 10] as Point),
            0.3,
          );
      }
  },
  bareTree(D) {
    /** The upper side of a limb, where snow stays. */
    const ledges: Point[][] = [];
    // a limb gets thinner, bends, and divides until it is a twig
    const limb = (x: number, y: number, a: number, l: number, w: number) => {
      const p: Point[] = [[x, y]],
        bend = D.jitter(0.16);
      let [X, Y, A] = [x, y, a];
      for (let i = 0; i < 4; i++) {
        A += bend + D.jitter(0.13) - A * 0.05; // back toward the light
        X += (Math.sin(A) * l) / 4;
        Y -= (Math.cos(A) * l) / 4;
        p.push([X, Y]);
      }
      const end = w * 0.62;
      D.kit(1);
      if (w > 2.6) taper(D, p, w, end, 0.75);
      else D.line(p, Math.max(0.1, w * 0.16));
      if (w > 2.2 && Math.abs(a) > 0.4) ledges.push(p.map(([q, r]) => [q, r - w * 0.5 - 1]));
      if (w < 0.8 || l < 12) return;
      const side = D.random() < 0.5 ? 1 : -1;
      limb(X, Y, A + side * (0.16 + 0.2 * D.random()), l * (0.76 + 0.12 * D.random()), end);
      limb(X, Y, A - side * (0.42 + 0.35 * D.random()), l * (0.6 + 0.16 * D.random()), end * 0.7);
      if (w > 1.6) limb(p[2][0], p[2][1], a - side * (0.6 + 0.4 * D.random()), l * 0.55, Math.min(1.9, end));
      if (w > 4) limb(p[3][0], p[3][1], a + side * (0.7 + 0.4 * D.random()), l * 0.55, 1.9);
    };
    const TRUNK: Point[] = [
      [434, 672],
      [438, 610],
      [433, 550],
      [440, 490],
      [436, 440],
    ];
    D.kit(0);
    for (const [d, y] of [
      [-7, 672],
      [7, 674],
      [0, 672],
    ]) {
      D.reload();
      D.line(
        [
          [434 + d * 1.7, y],
          [437 + d, 630],
          [434 + d * 0.7, 560],
        ],
        0.55,
        {angle: 0},
      );
    }
    D.kit(1);
    taper(D, TRUNK, 34, 15, 0.8);
    limb(438, 446, 0.1, 86, 13);
    limb(436, 462, -0.5, 82, 10);
    limb(440, 492, 0.72, 76, 9);
    limb(434, 528, -0.95, 66, 7);
    limb(438, 556, 1.05, 46, 5);
    // light on the bark, on the side of the cabin
    for (let i = 0; i < 44; i++) {
      const y = 662 - 214 * D.random(),
        half = 15 - (662 - y) * 0.034,
        x = 436 + half * (1.5 * D.random() - 0.6);
      D.kit(2);
      D.line(
        [
          [x, y],
          [x + D.jitter(2), y - 8 - 20 * D.random()],
        ],
        0.35,
      );
    }
    for (const p of ledges) {
      D.kit(3);
      D.line(p.slice(0, 4), 0.7);
    }
    // snow covers its base
    D.kit(4);
    for (let i = 0; i < 12; i++) D.dab(404 + i * 6, 676 + D.jitter(3), 0.5, {angle: D.jitter(0.3)});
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
