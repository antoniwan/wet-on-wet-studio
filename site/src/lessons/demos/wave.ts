import type {Point} from '../../data/lessons/common.ts';
import {band, blendUp, halves, heightAt, type DemoScript} from '../demo.ts';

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
    for (const y of [340, 290]) band(D, 0, y, 30, 0.5);
    for (const y of [235, 185]) band(D, 1, y, 36, 0.5);
    for (const y of [120, 60, 0]) band(D, 2, y, 40, 0.55);
    blendUp(D, 3, 320);
  },
  clouds(D) {
    const C: [number, number, number, number][] = [
      [230, 150, 220, 70],
      [930, 120, 230, 66],
      [620, 215, 150, 34],
      [70, 262, 130, 26],
      [1100, 250, 150, 30],
    ];
    const circles = (x: number, y: number, r: number, press: number, angle = 0) => {
      const p: Point[] = [];
      for (let a = 0; a < 7; a += 0.8) p.push([x + Math.cos(a) * r, y + Math.sin(a) * r * 0.7]);
      D.line(p, press, {part: 'corner', angle});
    };
    for (const [cx, cy, w, h] of C) {
      D.kit(0);
      for (let i = 0; i < 26; i++) {
        const u = D.random() * 2 - 1;
        circles(cx + u * w, cy - D.random() * h * (1 - u * u), 9, 0.45, D.jitter(1));
        if (i % 6 === 5) D.reload();
      }
      D.kit(1);
      const lit = Math.round(h * 0.75);
      for (let i = 0; i < lit; i++) {
        const u = (((i * 0.618) % 1) * 2 - 1) * 0.88,
          deep = D.random() ** 1.5 * 0.6;
        circles(cx + u * w, cy - h * (1 - u * u) * (1.1 - deep + 0.2 * Math.sin(u * 9 + cx)) - 4, 7 + D.random() * 5, 0.45, D.jitter(1));
        if (i % 4 === 3) D.reload();
      }
      D.kit(2);
      for (let x = cx - w * 0.9; x <= cx + w * 0.9; x += 26) circles(x, cy + 2, 12, 0.35);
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
    for (let y = 790; y < 920; y += 26) halves(D, 0, y, 0.55);
    for (let y = 722; y < 800; y += 22) halves(D, 1, y, 0.5);
    for (let x = 20; x < 1200; x += 46) {
      D.kit(2);
      D.line(
        [
          [x, 750],
          [x, 840],
        ],
        0.25,
        {angle: 0},
      );
    }
    for (let y = 880, i = 0; y > 730; y -= 30, i++) {
      D.kit(2);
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
        0.2,
      );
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
    for (let i = 0; i < 260; i++) {
      const x = 640 + D.random() * 600,
        top = heightAt(TOP, x) + 20;
      D.dab(x, top + D.random() * (FOOT + 10 - top), 0.8, {angle: D.jitter(1.3)});
      if (i % 8 === 7) D.reload();
    }
    D.kit(1);
    for (let i = 0; i < 200; i++) {
      const x = 620 + D.random() * 620,
        top = heightAt(TOP, x),
        lump = 0.5 + 0.5 * Math.sin(x * 0.045);
      D.dab(x, top + D.random() ** 1.6 * (50 + 80 * lump), 0.7, {angle: D.jitter(1.3)});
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
    for (let i = 0; i < 13; i++) {
      const x = 20 + i * 48 + D.jitter(14),
        top = heightAt(CREST, x),
        p: Point[] = [],
        from = 0.35 + D.random() * 0.25;
      for (let t = from; t <= 1; t += 0.05)
        p.push([x - 100 * Math.sin((t * Math.PI) / 2) ** 2 + 6 * Math.sin(t * 16 + i * 2), top + (FOOT - top) * t]);
      D.kit(3);
      D.line(p, 0.15);
    }
    D.kit(1);
    for (let i = 0; i < 150; i++) {
      const x = D.random() * 1220;
      D.dab(x, FOOT + 6 + 8 * Math.sin(x * 0.02) + D.jitter(10), 0.55, {angle: D.jitter(1.2)});
      if (i % 8 === 7) D.reload();
    }
  },
  shore(D) {
    const edge = (x: number, y: number) => y + 26 * Math.sin(x * 0.0065 + 0.6) + 8 * Math.sin(x * 0.023);
    const run = (y: number, lower: number) => {
      const p: Point[] = [];
      for (let x = -10; x <= 1260; x += 20) p.push([x, edge(x, y) + lower]);
      return p;
    };
    const line = run(816, 0);
    for (let i = 0; i + 8 < line.length; i += 7) {
      D.kit(0);
      D.line(
        line.slice(i, i + 9).map(([x, y]) => [x, y + 9] as Point),
        0.9,
      );
    }
    for (let i = 0; i + 2 < line.length; i += 2) {
      D.kit(1);
      D.line(line.slice(i, i + 3), 0.8, {angle: Math.PI / 2, part: 'corner'});
    }
    for (let x = 0; x < 1210; x += 24) {
      D.kit(2);
      D.line(
        [
          [x, edge(x, 816) - 2],
          [x + D.jitter(6), edge(x, 816) - 40],
        ],
        0.3,
        {angle: 0},
      );
    }
  },
};
