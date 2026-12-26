import type {Point} from '../../data/lessons/common.ts';
import {band, evergreen, bush, type DemoScript} from '../demo.ts';

/* What each step of Evening glow paints, by step id. D.kit(0) is the first kit of that step in data/lessons/dusk.ts. */
export const duskDemos: Record<string, DemoScript> = {
  sky(D) {
    for (const y of [510, 440, 580]) band(D, 0, y, 34, 0.5);
    for (const y of [360, 655]) band(D, 1, y, 40, 0.5);
    band(D, 1, 405, 40, 0.3);
    band(D, 1, 620, 34, 0.3);
  },
  darkSky(D) {
    for (const y of [285, 215, 725]) band(D, 0, y, 42, 0.5);
    for (const y of [135, 60, -5, 800, 875]) band(D, 1, y, 42, 0.6);
    // every row starts from the other side and overlaps half of the one before it, so that no edges are left
    let back = false;
    const across = (pts: Point[], press: number) => {
      D.kit(2);
      D.line(back ? pts.reverse() : pts, press);
      back = !back;
    };
    const crissCrossRow = (y: number) => {
      const p: Point[] = [];
      for (let x = -82, i = 0; x <= 1292; x += 52, i++) p.push([x, y + (i % 2 ? 62 : -62)]);
      across(p, 0.42);
    };
    const longStroke = (y: number) =>
      across(
        [
          [-30, y],
          [1230, y + D.jitter(6)],
        ],
        0.25,
      );
    for (let y = 440; y > -40; y -= 40) crissCrossRow(y);
    for (let y = 590; y < 940; y += 40) crissCrossRow(y);
    for (let y = 500; y > 0; y -= 50) longStroke(y);
    for (let y = 540; y < 900; y += 50) longStroke(y);
  },
  hills(D) {
    D.kit(0);
    let n = 0;
    for (let x = -10; x < 1220; x += 10) {
      const top = 545 - 36 * Math.sin(x * 0.0045 + 2.2) - 14 * Math.sin(x * 0.021) - D.random() * 12;
      for (let y = 596; y > top; y -= 17) D.dab(x, y, 0.55, {angle: Math.PI / 2 + D.jitter(0.12), part: 'corner'});
      if (n++ % 8 === 7) D.reload();
    }
    D.kit(2);
    for (let x = 0; x < 1220; x += 40) D.dab(x, 592, 0.5, {});
    D.kit(1);
    n = 0;
    // height of the dark row: nothing in the middle, more toward the edges
    const height = (x: number) => Math.max(0, 130 * (Math.abs(x - 570) / 600 - 0.38));
    for (let x = -10; x < 1220; x += 9) {
      if (!height(x)) continue;
      const top = 604 - height(x) - 15 * Math.sin(x * 0.06) - D.random() * 14;
      for (let y = 610; y > top; y -= 16) D.dab(x, y, 0.6, {angle: Math.PI / 2 + D.jitter(0.12), part: 'corner'});
      if (n++ % 7 === 6) D.reload();
    }
    // a clean brush for every stroke, so that none carries dark paint to where the water is light
    for (let x = 8; x < 1200; x += 20) {
      const length = 40 + height(x) * 1.2 + D.jitter(14);
      D.kit(2);
      D.line(
        [
          [x, 600],
          [x + D.jitter(3), 600 + length],
        ],
        0.25,
      );
    }
    for (let y = 640; y < 760; y += 24)
      for (const side of [-30, 1230]) {
        D.kit(2);
        D.line(
          [
            [570 + D.jitter(60), y + D.jitter(4)],
            [side, y + D.jitter(4)],
          ],
          0.12,
        );
      }
  },
  trees(D) {
    evergreen(D, 190, 200, 790, 96);
    evergreen(D, 70, 300, 800, 84);
    evergreen(D, 318, 420, 780, 58);
    evergreen(D, 1085, 440, 780, 56);
    evergreen(D, 1165, 370, 790, 66);
    D.kit(2);
    const bushes: [cx: number, cy: number, w: number, h: number][] = [
      [60, 840, 170, 80],
      [240, 860, 170, 75],
      [420, 900, 150, 55],
      [120, 920, 220, 90],
      [1150, 850, 130, 75],
      [1020, 900, 130, 60],
      [1140, 930, 160, 90],
      [600, 940, 200, 50],
    ];
    for (const b of bushes) bush(D, ...b, 44, 0.85);
    D.kit(3);
    for (const [a, b, y] of [
      [520, 690, 616],
      [660, 800, 617],
      [560, 640, 668],
      [690, 745, 712],
      [600, 650, 748],
    ]) {
      D.line(
        [
          [a, y],
          [b, y],
        ],
        0.55,
        {angle: 0.01},
      );
      D.reload();
    }
  },
};
