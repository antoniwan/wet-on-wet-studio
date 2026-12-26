import type {Point} from '../../data/lessons/common.ts';
import {RIDGE} from '../../data/lessons/lake.ts';
import {crissCross, sweep, cloud, evergreen, bush, heightAt, type DemoScript} from '../demo.ts';

const KNIFE_CORNER = 17; // half the width of the knife's corner, px

/* What each step of Mountain lake paints, by step id. D.kit(0) is the first kit of that step in data/lessons/lake.ts. */
export const lakeDemos: Record<string, DemoScript> = {
  sky(D) {
    D.kit(0);
    crissCross(D, -20, 1220, -20, 420, 7, 0.55, 74);
    D.kit(0);
    for (let i = 0; i < 9; i++) {
      const y = 632 + i * 30;
      D.line(
        [
          [-30, y],
          [250 + D.random() * 230, y + 3],
        ],
        0.42,
      );
      D.line(
        [
          [1230, y + 6],
          [950 - D.random() * 230, y + 8],
        ],
        0.42,
      );
      if (i === 4) D.kit(0);
    }
    D.kit(1);
    crissCross(D, -20, 1220, 20, 500, 6, 0.42, 110);
    sweep(D, 20, 520, 56, 0.3);
    for (const y of [690, 770, 850]) {
      D.kit(1);
      crissCross(D, -20, 1220, y - 20, y + 20, 1, 0.4, 80);
    }
    sweep(D, 645, 890, 34, 0.3);
  },
  clouds(D) {
    const C: [cx: number, cy: number, w: number, h: number][] = [
      [285, 235, 150, 88],
      [950, 205, 140, 80],
      [690, 125, 85, 40],
    ];
    for (const c of C) {
      D.kit(0);
      cloud(D, ...c);
    }
    for (const [cx, cy, w, h] of C) {
      D.kit(1);
      for (let r = 0; r < 3; r++)
        for (let x = cx - w * (0.8 + r * 0.12); x <= cx + w * (0.8 + r * 0.12); x += 24) {
          const p: Point[] = [];
          for (let a = 0; a < 9; a += 0.7) p.push([x + Math.cos(a) * 16, cy - h * 0.12 + r * 13 + Math.sin(a) * 9]);
          D.line(p, 0.42, {part: 'corner'});
        }
      for (let x = cx - w * 0.8; x < cx + w * 0.8; x += 60)
        D.line(
          [
            [x, cy],
            [x + 6, cy - h * 0.5],
          ],
          0.1,
        );
    }
  },
  mountain(D) {
    D.kit(0);
    let n = 0;
    const sl = (x: number, e: number) => Math.atan2(heightAt(RIDGE, x + e) - heightAt(RIDGE, x - e), 2 * e);
    // the highest place for the knife at which none of its edge stands above the ridge
    const under = (x: number, angle: number) => {
      let y = 0;
      for (let u = -KNIFE_CORNER; u <= KNIFE_CORNER; u++) y = Math.max(y, heightAt(RIDGE, x + u * Math.cos(angle)) - u * Math.sin(angle));
      return y;
    };
    for (let x = 158; x < 1006; x += 4) {
      const angle = sl(x, 3),
        y = under(x, angle);
      D.line(
        [
          [x, y + 2],
          [x + (x > 540 ? 4 : -4), y + Math.min(36, (552 - y) * 0.5)],
        ],
        1,
        {angle, part: 'corner'},
      );
      if (n++ % 3 === 2) D.reload();
    }
    for (let x = 190; x < 985; x += 15) {
      const y = heightAt(RIDGE, x) + 28,
        len = Math.min(110, (525 - y) * 0.4);
      if (len < 12) continue;
      D.line(
        [
          [x, y],
          [x + (x > 540 ? 10 : -10), y + len],
        ],
        1,
        {angle: sl(x, 22) * 0.8},
      );
      if (n++ % 3 === 2) D.reload();
    }
    D.kit(1);
    for (let x = 205; x < 975; x += 26) {
      const y = heightAt(RIDGE, x),
        out = (x - 540) * 0.13;
      D.line(
        [
          [x, y + 24 + Math.min(80, (497 - y) * 0.36) * 0.7],
          [x + out, 588],
        ],
        0.5,
        {angle: (540 - x) * -0.0006},
      );
    }
    D.kit(1);
  },
  snow(D) {
    D.kit(0);
    const pk = [
      [372, 300, 0.8],
      [520, 205, 1.5],
      [622, 250, 0.9],
      [752, 330, 0.8],
      [300, 405, 0.45],
    ];
    for (const [x, y, s] of pk)
      for (let i = 0; i < 9 * s; i++) {
        const f = i / (9 * s),
          sx = x + f * 80 * s,
          sy = Math.max(heightAt(RIDGE, sx), y + f * 45 * s) + 5 + (i % 3) * 14 * s,
          l = (46 + D.random() * 48) * s * (1 - f * 0.35);
        D.line(
          [
            [sx, sy],
            [sx + l * 0.34, sy + l * 0.55],
            [sx + l * 0.46 + D.jitter(8), sy + l],
          ],
          0.24 + D.random() * 0.16,
          {angle: 0.85 + D.jitter(0.25)},
        );
        if (i % 3 === 2) D.reload();
      }
    D.kit(1);
    for (const [x, y, s] of pk)
      for (let i = 0; i < 8 * s; i++) {
        const f = i / (8 * s),
          sx = x - 9 - f * 70 * s,
          sy = Math.max(heightAt(RIDGE, sx), y + f * 40 * s) + 12 + (i % 3) * 12 * s,
          l = (36 + D.random() * 40) * s;
        D.line(
          [
            [sx, sy],
            [sx - l * 0.4, sy + l * 0.6],
            [sx - l * 0.5, sy + l],
          ],
          0.24 + D.random() * 0.14,
          {angle: -0.8 + D.jitter(0.25)},
        );
        if (i % 3 === 2) D.reload();
      }
  },
  mist(D) {
    // only taps: strokes would leave vertical lines. Each row is lighter than the one below it, so the mist fades upward
    const tap = (x: number, y: number, press: number, turn: number) => {
      if (y > heightAt(RIDGE, x) + 60) D.dab(x, y, press, {angle: D.jitter(turn)});
    };
    [0.6, 0.54, 0.45, 0.33].forEach((press, row) => {
      D.kit(0);
      for (let x = 215; x < 960; x += 14) tap(x + D.jitter(12), 566 - row * 22 + D.jitter(8), press, 0.9);
    });
    D.kit(1);
    for (let row = 0; row < 5; row++) for (let x = 215; x < 965; x += 16) tap(x + D.jitter(14), 568 - row * 24 + D.jitter(10), 0.5, 1.2);
  },
  distantTrees(D) {
    D.kit(0);
    let n = 0;
    for (let x = -10; x < 1220; x += 9) {
      const e = Math.abs(x - 610) / 610,
        tall = 22 + 62 * e * e + 15 * Math.sin(x * 0.05) * Math.sin(x * 0.013 + 1) + D.random() * 12;
      for (let y = 606; y > 606 - tall; y -= 17) D.dab(x, y - 4, 0.55, {angle: Math.PI / 2 + D.jitter(0.12), part: 'corner'});
      if (n++ % 9 === 8) D.reload();
    }
    D.kit(1);
    for (let x = 20; x < 1200; x += 60) {
      const e = Math.abs(x - 610) / 610;
      D.line(
        [
          [x, 600],
          [x, 650 + 100 * e],
        ],
        0.5,
      );
    }
    D.kit(1);
    for (let y = 636; y < 780; y += 30)
      D.line(
        [
          [-20, y],
          [1220, y],
        ],
        0.16,
      );
    D.kit(2);
    for (const [a, b] of [
      [20, 300],
      [260, 560],
      [540, 830],
      [800, 1010],
      [980, 1190],
    ]) {
      D.line(
        [
          [a, 612],
          [b, 612],
        ],
        0.8,
        {angle: 0.02},
      );
      D.reload();
    }
  },
  evergreens(D) {
    evergreen(D, 925, 425, 735, 56);
    evergreen(D, 1052, 300, 770, 84);
    evergreen(D, 1160, 390, 780, 70);
    evergreen(D, 95, 405, 740, 62);
    evergreen(D, 14, 330, 760, 66);
    evergreen(D, 190, 520, 730, 38);
    D.kit(2);
    for (const [x, top, bot, w] of [
      [925, 445, 725, 50],
      [1052, 325, 755, 76],
      [95, 430, 725, 55],
      [1160, 420, 760, 60],
    ])
      for (let y = top; y < bot; y += 21) {
        const s = 6 + (w * (y - top)) / (bot - top);
        D.dab(x + s * (0.25 + 0.6 * D.random()), y + 6, 0.2, {angle: 0.3, part: 'corner'});
        if (D.random() < 0.2) D.reload();
      }
  },
  bushes(D) {
    D.kit(0);
    const L: [cx: number, cy: number, w: number, h: number][] = [
        [60, 800, 130, 70],
        [210, 830, 130, 75],
        [340, 890, 120, 70],
        [70, 900, 160, 90],
        [230, 920, 170, 70],
      ],
      R: [cx: number, cy: number, w: number, h: number][] = [
        [1130, 810, 130, 70],
        [990, 830, 120, 70],
        [870, 890, 110, 65],
        [1120, 910, 170, 90],
        [980, 920, 170, 70],
      ];
    for (const b of [...L, ...R]) bush(D, ...b, 40, 0.85);
    const hi = (x: number, y: number, w: number, h: number, n: number, k: number) => {
      D.kit(k);
      for (let i = 0; i < n; i++) {
        const a = 0.25 + 2.3 * D.random(),
          q = 0.62 + 0.38 * D.random();
        D.dab(x + Math.cos(a) * w * q, y - Math.sin(a) * h * q, 0.34, {angle: D.jitter(1.2)});
        if (i % 7 === 6) D.reload();
      }
    };
    hi(70, 800, 85, 55, 11, 1);
    hi(215, 832, 82, 55, 12, 2);
    hi(340, 888, 78, 50, 11, 1);
    hi(95, 895, 100, 55, 12, 1);
    hi(230, 925, 90, 48, 9, 1);
    hi(1130, 806, 85, 55, 11, 1);
    hi(990, 832, 80, 55, 12, 1);
    hi(872, 888, 76, 48, 11, 2);
    hi(1110, 900, 105, 58, 12, 1);
    hi(970, 925, 90, 48, 9, 1);
    D.kit(3);
    D.line(
      [
        [338, 806],
        [420, 812],
      ],
      0.7,
      {angle: 0.03},
    );
    D.reload();
    D.line(
      [
        [438, 872],
        [520, 874],
      ],
      0.7,
      {angle: 0.02},
    );
    D.reload();
    D.line(
      [
        [770, 868],
        [840, 866],
      ],
      0.7,
      {angle: -0.02},
    );
    D.reload();
    D.line(
      [
        [846, 812],
        [905, 808],
      ],
      0.7,
      {angle: -0.03},
    );
  },
};
