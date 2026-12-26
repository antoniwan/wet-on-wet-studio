import type {Point} from '../../data/lessons/common.ts';
import {bush, crissCross, halves, heightAt, type Demo, type DemoScript} from '../demo.ts';

/** Strokes along an oval around the light: crisscross, or smooth with `size` 0. */
function ring(D: Demo, kit: number, rx: number, ry: number, press: number, size = 26) {
  for (const side of [1, -1]) {
    D.kit(kit);
    const p: Point[] = [];
    for (let a = -Math.PI / 2, i = 0; a < Math.PI / 2 + 0.1; a += 36 / Math.max(rx, ry), i++) {
      const s = i % 2 ? size : -size;
      p.push([600 + side * Math.cos(a) * (rx + s), 250 + Math.sin(a) * (ry + s)]);
    }
    D.line(p, press);
  }
}
const LIP = 400, // where the water starts to fall
  POOL = 700;
type Rock = [x: number, y: number, w: number, h: number];
/** x and y of the middle of the base, width and height. */
const LOOSE: Rock[] = [
  [452, 762, 120, 62],
  [764, 770, 130, 66],
  [566, 828, 120, 44],
  [690, 858, 76, 30],
];
/** The top of the left rock face. The right one is its mirror image, moved a little. */
const TOP: Point[] = [
  [-10, 372],
  [60, 356],
  [130, 372],
  [170, 400],
  [240, 390],
  [300, 408],
  [345, 428],
  [400, 420],
  [450, 432],
  [486, 452],
];
/** Its side, next to the water: x by height. */
const SIDE: Point[] = [
  [420, 494],
  [470, 488],
  [520, 502],
  [570, 484],
  [620, 492],
  [670, 470],
  [720, 452],
  [780, 400],
];
const topOf = (x: number) => heightAt(TOP, x < 600 ? x : 1212 - x);
const mirror = (x: number, side: number) => (side > 0 ? x : 1206 - x);
const dome = (h: number, u: number) => h * Math.sqrt(1 - u * u * 0.9);

/* What each step of Forest waterfall paints, by step id. D.kit(0) is the first kit of that step in data/lessons/falls.ts. */
export const fallsDemos: Record<string, DemoScript> = {
  light(D) {
    D.kit(0);
    crissCross(D, 480, 720, 180, 330, 3, 0.5, 60);
    ring(D, 0, 150, 120, 0.5);
    ring(D, 0, 220, 175, 0.4);
    ring(D, 1, 290, 230, 0.5);
    ring(D, 1, 360, 285, 0.5);
    for (const [rx, ry] of [
      [430, 335],
      [500, 385],
      [570, 430],
      [640, 470],
      [720, 510],
    ])
      ring(D, 2, rx, ry, 0.55);
    for (let rx = 160; rx < 720; rx += 45) ring(D, 3, rx, rx * 0.76, 0.4, 34);
    for (let rx = 180; rx < 720; rx += 60) ring(D, 3, rx, rx * 0.76, 0.25, 0);
  },
  woods(D) {
    const leaves = (k: number, places: [number, number, number, number, number][]) => {
      for (const [cx, cy, w, h, n] of places) {
        D.kit(k);
        for (let i = 0; i < n; i++) {
          const a = Math.PI * 2 * D.random(),
            q = Math.sqrt(D.random());
          D.dab(cx + Math.cos(a) * w * q, cy + Math.sin(a) * h * q, 0.5, {angle: Math.PI / 2 + D.jitter(0.6), part: 'corner'});
          if (i % 12 === 11) D.reload();
        }
      }
    };
    leaves(0, [
      [420, 330, 120, 90, 80],
      [780, 330, 120, 90, 80],
      [600, 385, 160, 36, 60],
      [330, 130, 90, 70, 40],
      [870, 130, 90, 70, 40],
    ]);
    for (const [x, y0, lean, wide] of [
      [318, -10, 10, 5],
      [392, -10, -14, 2],
      [452, -10, 12, 1],
      [526, -10, -8, 0],
      [690, -10, 10, 0],
      [748, -10, -9, 1],
      [826, -10, 14, 3],
      [905, -10, -9, 5],
    ] as const)
      for (let d = 0; d <= wide; d += 1.5) {
        D.kit(1);
        D.line(
          [
            [x + lean + d * 0.5, y0],
            [x + d * 0.8, 230],
            [x - lean * 0.3 + d, 430],
          ],
          0.6,
        );
      }
    D.kit(3);
    for (let x = 330; x <= 880; x += 26) D.dab(x, 405 + D.jitter(14), 0.5, {angle: D.jitter(0.8)});
    leaves(2, [
      [220, 330, 150, 90, 90],
      [985, 330, 150, 90, 90],
      [60, 260, 110, 130, 70],
      [1145, 260, 110, 130, 70],
      [330, 400, 90, 36, 34],
      [880, 400, 90, 36, 34],
      [270, 90, 120, 70, 50],
      [950, 80, 120, 70, 50],
    ]);
  },
  pool(D) {
    for (let y = 650; y < 920; y += 26) halves(D, 0, y, 0.5);
    for (let y = 660, i = 0; y < 900; y += 34, i++) {
      D.kit(1);
      D.line(
        i % 2
          ? [
              [1230, y],
              [-30, y],
            ]
          : [
              [-30, y],
              [1230, y],
            ],
        0.25,
      );
    }
  },
  cliff(D) {
    D.kit(0);
    let n = 0;
    for (const side of [1, -1])
      for (let y0 = 340; y0 < 760; y0 += 60)
        for (let x = 0; x < 500; x += 15) {
          const X = mirror(x, side),
            top = Math.max(topOf(X), y0) + D.jitter(5);
          if (top > y0 + 60 || x > heightAt(SIDE, top + 30) - 8) continue;
          D.line(
            [
              [X, top],
              [X + D.jitter(4), Math.min(y0 + 72, 770)],
            ],
            1,
            {angle: side * 0.12 + D.jitter(0.25), part: x > 440 || top > y0 ? 'corner' : 'full'},
          );
          if (n++ % 3 === 2) D.reload();
        }
    for (const side of [1, -1])
      for (let x = 20; x <= 370; x += 40) {
        D.kit(1);
        D.line(
          [
            [mirror(x, side), 750],
            [mirror(x, side) + D.jitter(3), 830 + D.jitter(16)],
          ],
          0.35,
          {angle: 0},
        );
      }
    for (const [a, b] of [
      [410, -30],
      [790, 1230],
    ])
      for (let y = 780; y < 850; y += 30) {
        D.kit(1);
        D.line(
          [
            [a, y],
            [b, y],
          ],
          0.12,
        );
      }
  },
  water(D) {
    for (let x = 530; x <= 680; x += 70) {
      D.kit(0);
      D.line(
        [
          [x, LIP],
          [x, POOL],
        ],
        1,
        {angle: 0},
      );
    }
    for (let x = 494; x <= 712; x += 20) {
      D.kit(1);
      D.line(
        [
          [x, LIP + 4 + Math.abs(x - 600) * 0.06],
          [x, POOL + 6],
        ],
        0.5,
        {angle: 0},
      );
    }
    const fall = (x: number, y0: number, y1: number, out: number, press: number) => {
      const p: Point[] = [[x - Math.sign(out) * 6, y0 - 5]];
      for (let t = 0; t <= 1.001; t += 0.125) p.push([x + out * Math.sqrt(t), y0 + (y1 - y0) * t]);
      D.kit(2);
      D.line(p, press, {part: 'edge', angle: 0.0});
    };
    for (let i = 0; i < 7; i++) fall(522 + i * 26 + D.jitter(5), LIP + 6, 548 + D.jitter(12), (i - 3) * 3, 0.3 + 0.15 * D.random());
    for (let i = 0; i < 9; i++)
      fall(500 + i * 25 + D.jitter(5), 562 + D.jitter(5), POOL + D.jitter(6), (i - 4) * 3, 0.3 + 0.15 * D.random());
    // foam where the water lands: solid at the base, softer above
    D.kit(2);
    for (let i = 0; i < 80; i++) {
      const u = D.random() * 2 - 1;
      D.dab(606 + u * 135, POOL + 14 - D.random() * 34 * (1 - u * u * 0.6), 0.6, {angle: D.jitter(1.2), part: 'corner'});
      if (i % 10 === 9) D.reload();
    }
    D.kit(2);
    for (let i = 0; i < 26; i++) {
      D.dab(515 + i * 7, 556 + D.jitter(6), 0.4, {angle: D.jitter(1), part: 'corner'});
      if (i % 9 === 8) D.reload();
    }
    D.kit(3);
    for (let x = 480; x <= 735; x += 20) D.dab(x, POOL - 24 + D.jitter(8), 0.4, {angle: D.jitter(0.8)});
    for (const [a, b, y] of [
      [480, 740, 724],
      [510, 700, 742],
      [545, 670, 762],
    ]) {
      D.kit(2);
      D.line(
        [
          [a, y],
          [b, y],
        ],
        0.2,
        {part: 'edge', angle: 0},
      );
    }
  },
  rocks(D) {
    // ledges in uneven rows. The side of each one next to the water is lit
    for (const side of [1, -1])
      for (let row = 0; row < 6; row++)
        for (let x = 10 + (row % 2) * 46; x < 480; x += 84 + D.jitter(16)) {
          const y = Math.max(topOf(mirror(x, side)) + 12, 420) + row * 56 + D.jitter(16);
          if (y > 725 || x > heightAt(SIDE, y) - 34 || D.random() < 0.12) continue;
          const tilt = side * (0.12 + D.jitter(0.2)),
            wide = 1 + Math.floor(D.random() * 2.4);
          for (let k = 0; k <= wide; k++) {
            const X = mirror(x + k * 17, side),
              l = (34 + D.random() * 26) * (1 - k * 0.18);
            if (x + k * 17 > heightAt(SIDE, y) - 22) break;
            D.kit(0);
            D.line(
              [
                [X, y + k * 5],
                [X + side * 5, y + k * 5 + l],
              ],
              0.3 + D.random() * 0.14,
              {angle: tilt, part: k % 2 ? 'corner' : 'full'},
            );
          }
          D.kit(1);
          D.line(
            [
              [mirror(x - 26, side), y + 8],
              [mirror(x - 34, side), y + 50 + D.jitter(12)],
            ],
            0.32,
            {angle: -side * 0.5},
          );
        }
    for (const [x, y, w, h] of LOOSE) {
      for (let u = -0.92; u <= 0.93; u += 14 / w) {
        D.kit(2);
        D.line(
          [
            [x + (u * w) / 2, y - dome(h, u) + D.jitter(2)],
            [x + (u * w) / 2, y + 4],
          ],
          1,
          {angle: u * 0.8, part: 'corner'},
        );
      }
      const lit = x < 600 ? 1 : -1;
      for (const [k, u, share] of [
        [1, -0.6, 0.5],
        [0, 0, 0.35],
        [0, 0.35, 0.5],
        [0, 0.65, 0.5],
      ] as const) {
        const v = u * lit,
          top = y - dome(h, v);
        D.kit(k);
        D.line(
          [
            [x + (v * w) / 2, top + 6],
            [x + (v * w) / 2 + v * 14, top + 6 + h * share],
          ],
          0.42,
          {angle: v * 0.8, part: 'corner'},
        );
      }
      D.kit(3);
      D.line(
        [
          [x - w * 0.55, y + 4],
          [x + w * 0.55, y + 4],
        ],
        0.6,
        {angle: 0},
      );
    }
  },
  leaves(D) {
    const L: Rock[] = [
      [60, 372, 110, 60],
      [215, 392, 100, 46],
      [345, 402, 80, 36],
      [432, 436, 56, 34],
      [60, 850, 150, 110],
      [220, 900, 150, 80],
    ];
    const R: Rock[] = [
      [1150, 358, 110, 60],
      [1000, 378, 100, 46],
      [865, 396, 80, 36],
      [776, 434, 56, 34],
      [1145, 850, 150, 110],
      [985, 905, 150, 80],
    ];
    D.kit(0);
    for (const b of [...L, ...R]) bush(D, ...b, 40, 0.8);
    [...L, ...R].forEach(([x, y, w, h], i) => {
      D.kit(i % 3 === 1 ? 2 : 1);
      for (let n = 0; n < 20; n++) {
        const a = 0.3 + 2.5 * D.random(),
          q = 0.45 + 0.55 * D.random();
        D.dab(x + Math.cos(a) * w * q * 0.9, y - Math.sin(a) * h * q, 0.5, {angle: D.jitter(1.2)});
        if (n % 5 === 4) D.reload();
      }
    });
  },
};
