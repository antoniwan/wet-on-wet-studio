import type {Point} from '../../data/lessons/common.ts';
import {bush, cloud, crossSky, halves, heightAt, taper, wisp, type DemoScript} from '../demo.ts';

const HORIZON = 372;
/** The top of the wave, left to right. */
const CREST: Point[] = [
  [-40, 520],
  [120, 500],
  [260, 462],
  [380, 432],
  [480, 424],
  [580, 440],
  [700, 490],
  [850, 540],
  [1000, 562],
  [1240, 570],
];
const FOOT = 700;

/* What each step of Ocean wave paints, by step id. D.kit(0) is the first kit of that step in data/lessons/wave.ts. */
export const waveDemos: Record<string, DemoScript> = {
  sky(D) {
    // the light is low and to the left, behind the wave
    crossSky(D, 340, 4, 4, (x, y) => Math.floor(((360 - y) / 360 + Math.abs(x - 430) / 2400 + 0.05 * Math.sin(x / 110)) * 4.3 - 0.25));
  },
  clouds(D) {
    const C: [cx: number, cy: number, w: number, h: number][] = [
      [560, 92, 110, 38],
      [1130, 150, 150, 70],
      [150, 170, 160, 70],
      [900, 208, 210, 68],
    ];
    for (const [cx, cy, w, h] of C) {
      D.kit(0);
      for (let i = 0, n = (w * h) / 230; i < n; i++) {
        const u = D.random() * 2 - 1;
        D.dab(cx + u * w * 1.02, cy + 14 - D.random() * h * 0.8 * (1 - u * u), 0.6, {angle: D.jitter(1.5), part: 'corner'});
        if (i % 12 === 11) D.reload();
      }
      D.kit(1);
      cloud(D, cx - 8, cy - 12, w * 0.94, h);
      // clean brush: small circles melt the lower half of the light into the violet
      D.kit(2);
      for (let r = 0; r < 3; r++)
        for (let x = cx - w * (0.84 + r * 0.1); x <= cx + w * (0.84 + r * 0.1); x += 24) {
          const p: Point[] = [];
          for (let a = 0; a < 9; a += 0.7) p.push([x + Math.cos(a) * 15, cy - h * 0.2 + r * 14 + Math.sin(a) * 9]);
          D.line(p, 0.42, {part: 'corner'});
        }
    }
    // thin bands of cloud near the horizon
    for (const [x, y, l] of [
      [300, 288, 210],
      [620, 312, 180],
      [90, 326, 150],
      [860, 332, 220],
      [470, 262, 110],
    ]) {
      D.kit(0);
      wisp(D, x, y, l, 5, 2, 0.25);
      D.kit(2);
      D.line(
        [
          [x - l, y + 8],
          [x + l, y + 6],
        ],
        0.25,
      );
    }
  },
  sea(D) {
    // the first row is the horizon
    for (let y = HORIZON + 8; y < 570; y += 12) halves(D, 0, y, 0.5, {angle: Math.PI / 2, part: 'corner'});
    for (let y = HORIZON + 58, i = 0; y < 560; y += 34, i++) {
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
        0.3,
      );
    }
    D.kit(2);
    for (let i = 0; i < 40; i++) {
      const f = i / 40,
        y = HORIZON + 14 + f ** 1.4 * 150,
        x = D.random() * 1200,
        l = 18 + f * 60;
      D.line(
        [
          [x - l, y + 3],
          [x, y - 2],
          [x + l, y + 3],
        ],
        0.2,
        {angle: 0, part: 'edge'},
      );
      if (i % 3 === 2) D.reload();
    }
  },
  wave(D) {
    const arc = (x: number, from: number, to: number, press: number) => {
      const top = heightAt(CREST, x),
        p: Point[] = [];
      for (let t = from; t <= to + 0.01; t += (to - from) / 8) p.push([x - 100 * Math.sin((t * Math.PI) / 2) ** 2, top + (FOOT - top) * t]);
      D.line(p, press);
    };
    // how deep the light reaches below the crest: nothing at the sides
    const light = (x: number) => (Math.abs(x - 490) < 210 ? 0.5 * Math.cos(((x - 490) / 210) * (Math.PI / 2)) : 0);
    for (let x = 300; x <= 690; x += 15)
      if (light(x) > 0.1) {
        D.kit(0);
        arc(x, 0.02, light(x), 0.6);
      }
    for (let x = 240; x <= 760; x += 15) {
      D.kit(1);
      arc(x, light(x) > 0.12 ? light(x) * 0.8 : 0.02, light(x) + 0.28, 0.55);
    }
    for (let x = -20; x <= 1340; x += 16) {
      D.kit(2);
      arc(x + D.jitter(4), x > 240 && x < 760 ? light(x) + 0.2 : 0.02, 1, 0.6);
    }
    for (let x = 240; x <= 780; x += 22) {
      D.kit(3);
      arc(x, 0.05, 0.95, 0.4);
    }
  },
  sand(D) {
    for (let y = 850; y < 930; y += 26) halves(D, 0, y, 0.55);
    for (let y = 786; y < 850; y += 24) halves(D, 1, y, 0.5);
    for (let y = 716; y < 786; y += 22) halves(D, 2, y, 0.5);
    // clean brush: crisscross where two colours meet, then long strokes
    for (const y of [846, 784]) {
      D.kit(3);
      const p: Point[] = [];
      for (let x = -40, i = 0; x <= 1240; x += 44, i++) p.push([x, y + (i % 2 ? 24 : -24)]);
      D.line(p, 0.35);
    }
    for (let y = 890, i = 0; y > 730; y -= 32, i++) {
      D.kit(3);
      const p: Point[] = [];
      for (let x = -30; x <= 1230; x += 90) p.push([x, y + 6 * Math.sin(x / 170 + i)]);
      D.line(i % 2 ? p.reverse() : p, 0.2);
    }
    // grains and small shadows on the dry sand
    D.kit(4);
    for (let i = 0; i < 70; i++) {
      const f = D.random() ** 0.6;
      D.dab(D.random() * 1200, 838 + f * 62, 0.1 + 0.08 * f, {angle: D.jitter(0.4)});
      if (i % 16 === 15) D.reload();
    }
  },
  foam(D) {
    // the top of the breaking water, left to right
    const TOP: Point[] = [
      [600, 470],
      [680, 440],
      [760, 470],
      [850, 450],
      [940, 500],
      [1040, 488],
      [1130, 530],
      [1240, 520],
    ];
    D.kit(0);
    for (let i = 0; i < 400; i++) {
      const x = 640 + D.random() * 600,
        top = heightAt(TOP, x) + 20;
      D.dab(x, top + D.random() * (FOOT + 10 - top), 0.8, {angle: D.jitter(1.3)});
      if (i % 8 === 7) D.reload();
    }
    D.kit(1);
    for (let i = 0; i < 400; i++) {
      const x = 620 + D.random() * 620,
        top = heightAt(TOP, x),
        lump = 0.5 + 0.5 * Math.sin(x * 0.045);
      D.dab(x, top + D.random() ** 2 * (56 + 80 * lump), 0.75, {angle: D.jitter(1.5), part: 'corner'});
      if (i % 7 === 6) D.reload();
    }
    // the lip that falls over
    for (let i = 0; i < 20; i++) {
      const x = 430 + i * 13,
        y = heightAt(CREST, x);
      D.kit(2);
      D.line(
        [
          [x - 18, y + 4],
          [x + 4, y - 9],
          [x + 24, y + 6 + i * 2],
          [x + 32, y + 22 + i * 7],
        ],
        0.4,
        {part: 'corner', angle: 0.3},
      );
    }
    for (let x = -10; x < 440; x += 9) {
      if (x % 5 === 0) D.kit(2);
      D.dab(x, heightAt(CREST, x) - 2 + D.jitter(3), 0.35, {angle: D.jitter(0.6), part: 'corner'});
    }
    // foam on the face follows its curve
    for (let i = 0; i < 24; i++) {
      const x = 10 + i * 27 + D.jitter(12),
        top = heightAt(CREST, x),
        p: Point[] = [],
        from = 0.3 + D.random() * 0.4,
        to = Math.min(1, from + 0.2 + D.random() * 0.4);
      for (let t = from; t <= to; t += 0.05)
        p.push([x - 100 * Math.sin((t * Math.PI) / 2) ** 2 + 2.5 * Math.sin(t * 14 + i * 2), top + (FOOT - top) * t]);
      D.kit(3);
      D.line(p, 0.3);
    }
    // the foot of the wave: violet first, white on top, then a clean brush below
    const foot = (x: number) => FOOT + 4 + 9 * Math.sin(x * 0.017) + 5 * Math.sin(x * 0.053);
    D.kit(0);
    for (let i = 0; i < 90; i++) {
      const x = D.random() * 1220;
      D.dab(x, foot(x) + 12 + D.jitter(8), 0.6, {angle: D.jitter(1.2)});
      if (i % 8 === 7) D.reload();
    }
    D.kit(1);
    for (let i = 0; i < 190; i++) {
      const x = D.random() * 1220;
      D.dab(x, foot(x) - 4 + D.jitter(9), 0.5, {angle: D.jitter(1.5), part: 'corner'});
      if (i % 8 === 7) D.reload();
    }
    for (let x = 0, i = 0; x < 1220; x += 34, i++) {
      if (i % 5 === 0) D.kit(4);
      D.dab(x, foot(x) + 30, 0.4, {angle: D.jitter(0.5)});
    }
  },
  shore(D) {
    // the edge of the thin sheet of water: rounded lobes that meet in points
    const edge = (x: number, y: number) =>
      y + 15 * Math.sin(x * 0.0052 + 0.4) + 24 * Math.abs(Math.sin(x * 0.0088 + 0.5)) + 5 * Math.sin(x * 0.031);
    const along = (x0: number, x1: number, y: number, lower: number, wobble = 0) => {
      const p: Point[] = [];
      for (let x = x0; x <= x1; x += 12) p.push([x, edge(x, y) + lower + wobble * Math.sin(x * 0.09 + y) + D.jitter(wobble * 0.4)]);
      return p;
    };
    // the sheet of water is paler than the wet sand
    for (let x = 0; x < 1220; x += 34) {
      D.kit(0);
      D.line(
        [
          [x, edge(x, 806) - 4],
          [x + D.jitter(5), edge(x, 806) - 48],
        ],
        0.3,
        {angle: 0},
      );
    }
    for (let x = -20; x < 1220; x += 150) {
      D.kit(1);
      taper(D, along(x, x + 170, 806, 11), 3, 3, 0.35);
    }
    for (let x = -20; x < 1220; x += 110) {
      D.kit(2);
      taper(D, along(x, x + 122, 806, 0, 1.2), 11, 9, 0.9);
    }
    D.kit(3);
    for (let i = 0; i < 300; i++) {
      const x = D.random() * 1220;
      D.dab(x, edge(x, 806) + 3 - D.random() ** 2 * 14, 0.4, {angle: D.jitter(1.5), part: 'corner'});
      if (i % 9 === 8) D.reload();
    }
    // lines of foam that the water leaves behind
    for (const [lower, chance] of [
      [-17, 0.75],
      [-30, 0.6],
      [-44, 0.6],
      [-60, 0.45],
    ])
      for (let x = -20; x < 1220; x += 58) {
        if (D.random() > chance) continue;
        D.kit(2);
        D.line(along(x, x + 40 + D.random() * 60, 806, lower + D.jitter(4), 3.5), 0.18 + D.random() * 0.2);
      }
    for (let i = 0; i < 46; i++) {
      const x = D.random() * 1200,
        y = edge(x, 806) - 14 - D.random() * 40;
      D.kit(2);
      D.line(
        [
          [x, y],
          [x + 7 + D.jitter(4), y - 7],
          [x + 18 + D.jitter(6), y - 13],
        ],
        0.15,
      );
    }
  },
  grass(D) {
    const blade = (kit: number, x: number, y: number, h: number, lean: number, press: number) => {
      D.kit(kit);
      D.line(
        [
          [x, y],
          [x + lean * 0.18, y - h * 0.45],
          [x + lean * 0.5, y - h * 0.8],
          [x + lean, y - h],
        ],
        press,
      );
    };
    D.kit(0);
    for (const [x, y, w, h] of [
      [1150, 910, 90, 44],
      [1040, 912, 60, 22],
      [30, 912, 70, 26],
    ])
      bush(D, x, y, w, h, 26, 0.6);
    const places = (n: number, kit: number, high: number, press: number) => {
      for (let i = 0; i < n; i++) {
        const right = D.random() < 0.8,
          u = D.random(),
          x = right ? 1000 + 210 * u ** 0.7 : 90 * u;
        blade(kit, x, 905 - D.random() * 22, high * (right ? 0.45 + 0.55 * u : 0.5) * (0.6 + 0.4 * D.random()), D.jitter(46) - 22, press);
      }
    };
    places(110, 1, 200, 0.2);
    places(70, 2, 190, 0.15);
  },
};
