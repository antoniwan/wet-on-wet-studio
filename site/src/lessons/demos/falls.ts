import type {Point} from '../../data/lessons/common.ts';
import {bush, crosses, halves, heightAt, taper, type Demo, type DemoScript} from '../demo.ts';

/** The middle of the light. */
const SUN: Point = [610, 215];
const LIP = 392, // where the water starts to fall
  LEDGE = 548,
  POOL = 706;

/** Crisscross strokes along an oval around the light. */
function ring(D: Demo, kit: number, rx: number, press: number, size: number, gap = 58) {
  const ry = rx * 0.78,
    places: Point[] = [];
  for (let a = 0.6 * D.random(), end = a + 2 * Math.PI; a < end; a += gap / Math.hypot(rx * Math.sin(a), ry * Math.cos(a))) {
    const [x, y] = [SUN[0] + Math.cos(a) * rx + D.jitter(8), SUN[1] + Math.sin(a) * ry + D.jitter(8)];
    if (x > -40 && x < 1240 && y > -40 && y < 700) places.push([x, y]);
  }
  crosses(D, kit, places, press, size);
}
/** Leaves tapped inside ovals: middle, half width, half height, number of taps. */
function leaves(D: Demo, kit: number, press: number, places: [x: number, y: number, w: number, h: number, n: number][]) {
  for (const [cx, cy, w, h, n] of places) {
    D.kit(kit);
    for (let i = 0; i < n; i++) {
      const a = Math.PI * 2 * D.random(),
        q = Math.sqrt(D.random());
      D.dab(cx + Math.cos(a) * w * q, cy + Math.sin(a) * h * q, press, {angle: D.jitter(1.2)});
      if (i % 10 === 9) D.reload();
    }
  }
}
/** The outline of both rock faces: the top edge, then the side next to the water (x by height). */
const LEFT = {
  top: [
    [-10, 318],
    [70, 306],
    [150, 330],
    [230, 338],
    [300, 366],
    [370, 372],
    [430, 398],
    [500, 408],
  ] as Point[],
  side: [
    [400, 508],
    [450, 522],
    [500, 510],
    [540, 520],
    [560, 478],
    [610, 492],
    [660, 474],
    [710, 440],
    [770, 372],
  ] as Point[],
};
const RIGHT = {
  top: [
    [690, 412],
    [750, 398],
    [810, 408],
    [880, 380],
    [960, 386],
    [1050, 356],
    [1130, 362],
    [1210, 340],
  ] as Point[],
  side: [
    [400, 690],
    [450, 676],
    [500, 690],
    [545, 684],
    [565, 728],
    [620, 718],
    [670, 740],
    [715, 772],
    [770, 846],
  ] as Point[],
};
const isRock = (x: number, y: number, gap = 0) =>
  x < 600 ? y > heightAt(LEFT.top, x) && x < heightAt(LEFT.side, y) - gap : y > heightAt(RIGHT.top, x) && x > heightAt(RIGHT.side, y) + gap;

/** A rounded shape: middle of its base, width and height. */
type Rock = [x: number, y: number, w: number, h: number];
/** A slab of the rock face: the outer corner of its top, its width toward the water, its height, and how much its top slopes down. */
type Slab = [x: number, y: number, w: number, h: number, slope: number];
const FACE_LEFT: Slab[] = [
  [-6, 372, 92, 120, 16],
  [100, 392, 124, 78, 20],
  [246, 408, 84, 104, 12],
  [344, 424, 108, 62, 16],
  [462, 436, 44, 96, 8],
  [64, 508, 112, 96, 18],
  [194, 500, 76, 132, 14],
  [288, 540, 122, 74, 20],
  [424, 520, 60, 118, 12],
  [-10, 616, 96, 90, 14],
  [104, 634, 128, 64, 20],
  [250, 652, 88, 92, 14],
  [352, 642, 104, 70, 16],
  [30, 716, 120, 48, 14],
  [176, 722, 84, 40, 10],
];
const FACE_RIGHT: Slab[] = [
  [1206, 402, 104, 104, 18],
  [1086, 414, 90, 132, 14],
  [980, 432, 124, 70, 20],
  [846, 440, 76, 112, 12],
  [756, 452, 60, 80, 10],
  [1196, 528, 130, 82, 20],
  [1050, 568, 106, 78, 16],
  [932, 534, 84, 124, 14],
  [834, 578, 92, 70, 14],
  [1206, 634, 90, 104, 14],
  [1100, 668, 134, 72, 20],
  [946, 680, 94, 70, 14],
  [838, 664, 62, 86, 10],
];
/** The rocks that stand in the water. */
const LOOSE: Rock[] = [
  [444, 766, 150, 78],
  [790, 778, 136, 70],
  [352, 806, 96, 44],
  [690, 822, 112, 46],
  [880, 826, 82, 36],
];
const dome = (h: number, u: number) => h * Math.pow(1 - Math.abs(u) ** 2.6, 0.5);

/** Light on a rock in the water: the strokes start at its rounded top and follow its side down. `lit` is 1 when the light comes from the right. */
function light(D: Demo, [x, y, w, h]: Rock, lit: number) {
  const pull = (kit: number, v: number, from: number, share: number, press: number) => {
    const u = v * lit,
      top = y - dome(h, u) + from;
    D.kit(kit);
    D.line(
      [
        [x + (u * w) / 2, top],
        [x + (u * w) / 2 + u * 10, top + h * share * 0.5],
        [x + (u * w) / 2 + u * 13, top + h * share],
      ],
      press,
      {angle: u * 0.75 + D.jitter(0.08), part: 'corner'},
    );
  };
  for (let v = -0.84; v < -0.3; v += 24 / w) pull(2, v, 8 + D.jitter(3), 0.42 + D.jitter(0.1), 0.33);
  for (let v = -0.32; v < 0.86; v += 24 / w) pull(0, v, 6 + D.jitter(3), 0.5 + D.jitter(0.14), 0.36);
  for (let v = 0.02; v < 0.8; v += 26 / w) pull(1, v, 3 + D.jitter(2), 0.24 + D.jitter(0.06), 0.4);
}
/** Light on a slab: its shadow side, its front, then its top edge. `lit` is 1 on the left face, where the light comes from the right. */
function slab(D: Demo, [x, y, w, h, slope]: Slab, lit: number) {
  const near = 1 - Math.min(1, Math.abs(x + (lit * w) / 2 - 600) / 640), // 1 next to the water
    tilt = lit * Math.atan2(slope, w),
    down = (kit: number, u: number, share: number, press: number) => {
      const X = x + lit * u * w,
        top = y + slope * u + 5 + D.jitter(4);
      D.kit(kit);
      D.line(
        [
          [X, top],
          [X + lit * D.jitter(5), top + (h * share) / 2],
          [X - lit * (2 + D.random() * 6), top + h * share],
        ],
        press,
        {angle: tilt + D.jitter(0.12), part: D.random() < 0.6 ? 'corner' : 'full'},
      );
    };
  for (let u = 0.02; u < 0.36; u += 19 / w) down(2, u, 0.62 + D.jitter(0.25), 0.3);
  for (let u = 0.36; u < 0.98; u += 19 / w) down(0, u, 0.68 + D.jitter(0.3), 0.31 + D.jitter(0.03));
  for (let u = 0.5; u < 0.98; u += 22 / w) if (D.random() < 0.35 + near) down(1, u, 0.2 + 0.34 * near * D.random(), 0.3 + 0.08 * near);
  // the top edge catches the most light
  D.kit(1);
  D.line(
    [
      [x + lit * w * 0.3, y + slope * 0.3 + D.jitter(2)],
      [x + lit * w * 0.7, y + slope * 0.7 - 2 + D.jitter(2)],
      [x + lit * w, y + slope],
    ],
    0.35 + 0.3 * near,
    {angle: tilt + 0.25 * lit, part: 'corner'},
  );
}
/** The dark shape of a rock in the water. */
function stone(D: Demo, kit: number, [x, y, w, h]: Rock) {
  let n = 0;
  D.kit(kit);
  for (let u = -0.9; u <= 0.91; u += 18 / w) {
    if (n++ % 4 === 3) D.reload();
    D.line(
      [
        [x + (u * w) / 2, y - dome(h, u) + D.jitter(2)],
        [x + (u * w) / 2, y + 3 - Math.abs(u) * 4],
      ],
      1,
      {angle: u * 0.8, part: 'corner'},
    );
  }
}

/* What each step of Forest waterfall paints, by step id. D.kit(0) is the first kit of that step in data/lessons/falls.ts. */
export const fallsDemos: Record<string, DemoScript> = {
  light(D) {
    for (const r of [30, 105, 175]) ring(D, 0, r, 0.5, 36);
    for (const r of [245, 315, 380]) ring(D, 1, r, 0.5, 36);
    for (const r of [450, 520, 590, 660, 730]) ring(D, 2, r, 0.55, 36);
    for (let r = 60; r < 770; r += 56) ring(D, 3, r, 0.4, 46, 62);
    // the light once more, and one last light pass
    for (const r of [20, 85]) ring(D, 0, r, 0.45, 34);
    for (const r of [60, 140, 220]) ring(D, 3, r, 0.25, 50, 80);
    // the lower rings: light strokes from side to side
    for (let y = 430, i = 0; y < 640; y += 40, i++) {
      const p: Point[] = [];
      for (let x = -30; x <= 1230; x += 90) p.push([x, y + 14 * Math.sin(x / 190 + i * 1.7)]);
      D.kit(3);
      D.line(i % 2 ? p.reverse() : p, 0.3);
    }
  },
  woods(D) {
    leaves(D, 0, 0.5, [
      [440, 345, 110, 60, 60],
      [760, 350, 110, 55, 60],
      [600, 385, 130, 26, 44],
      [370, 190, 80, 90, 44],
      [850, 200, 80, 90, 44],
    ]);
    // clean brush: turns the first leaves into mist
    for (let x = 330, i = 0; x <= 900; x += 34, i++) {
      if (i % 4 === 0) D.kit(3);
      D.dab(x, 372 + D.jitter(26), 0.45, {angle: D.jitter(0.8)});
    }
    for (const [pts, wide] of [
      [
        [
          [498, -10],
          [492, 180],
          [500, 410],
        ],
        3,
      ],
      [
        [
          [716, -10],
          [726, 200],
          [718, 410],
        ],
        4,
      ],
      [
        [
          [764, -10],
          [756, 210],
          [764, 410],
        ],
        2,
      ],
      [
        [
          [432, -10],
          [446, 170],
          [438, 400],
        ],
        7,
      ],
      [
        [
          [846, -10],
          [834, 200],
          [842, 400],
        ],
        8,
      ],
    ] as [Point[], number][]) {
      D.kit(1);
      taper(D, pts, wide * 0.55, wide * 1.2);
    }
    for (const p of [
      [
        [445, 180],
        [470, 140],
        [482, 96],
      ],
      [
        [441, 120],
        [416, 84],
        [404, 40],
      ],
      [
        [835, 190],
        [806, 146],
        [796, 100],
      ],
      [
        [838, 130],
        [866, 92],
        [874, 50],
      ],
      [
        [724, 150],
        [706, 118],
        [702, 84],
      ],
    ] as Point[][]) {
      D.kit(1);
      D.line(p, 0.5);
    }
    leaves(D, 2, 0.5, [
      [330, 330, 110, 60, 56],
      [905, 335, 110, 56, 56],
      [240, 190, 130, 110, 80],
      [985, 200, 120, 110, 80],
      [300, 40, 150, 56, 54],
      [930, 36, 150, 56, 54],
      [90, 250, 110, 110, 60],
      [1130, 260, 90, 110, 56],
    ]);
  },
  pool(D) {
    for (let y = 676; y < 800; y += 30) halves(D, 0, y, 0.5);
    for (let y = 800; y < 930; y += 30) halves(D, 1, y, 0.45);
    // clean brush: crisscross where the two colours meet, then level strokes
    for (const y of [770, 800, 830]) {
      D.kit(3);
      const p: Point[] = [];
      for (let x = -40, i = 0; x <= 1240; x += 46, i++) p.push([x, y + (i % 2 ? 34 : -34)]);
      D.line(p, 0.35);
    }
    // the light of the waterfall, pulled down into the water
    for (let x = 505; x <= 715; x += 35) {
      D.kit(2);
      D.line(
        [
          [x, 690],
          [x + D.jitter(4), 880 - Math.abs(x - 610) * 0.7],
        ],
        0.5,
        {angle: 0},
      );
    }
    for (let y = 684, i = 0; y < 905; y += 30, i++) {
      D.kit(3);
      const p: Point[] = [
        [-30, y],
        [1230, y],
      ];
      D.line(i % 2 ? p.reverse() : p, 0.12);
    }
  },
  cliff(D) {
    D.kit(0);
    let n = 0;
    for (const right of [false, true])
      for (let y0 = 300; y0 < 770; y0 += 58)
        for (let x = 0; x <= 520; x += 15) {
          const X = right ? 1200 - x : x,
            crown = heightAt(right ? RIGHT.top : LEFT.top, X),
            top = Math.max(crown, y0) + D.jitter(5),
            end = Math.min(y0 + 72, 768 + D.jitter(5));
          if (top > y0 + 56 || !isRock(X, Math.max(top + 24, 400), 10)) continue;
          D.line(
            [
              [X, top],
              [X + D.jitter(4), end],
            ],
            1,
            {
              angle: (right ? 0.12 : -0.12) + D.jitter(0.3),
              part: !isRock(X, Math.max(top + 24, 400), 50) || top > y0 + 8 ? 'corner' : 'full',
            },
          );
          if (n++ % 3 === 2) D.reload();
        }
    for (let x = 20; x < 1200; x += 40) {
      if (!isRock(x, 740, 20)) continue;
      D.kit(1);
      D.line(
        [
          [x, 752],
          [x + D.jitter(3), 838 + D.jitter(20)],
        ],
        0.35,
        {angle: 0},
      );
    }
    for (const [a, b] of [
      [440, -30],
      [770, 1230],
    ])
      for (let y = 784; y < 860; y += 24) {
        D.kit(1);
        D.line(
          [
            [a, y],
            [b, y],
          ],
          0.14,
        );
      }
  },
  water(D) {
    for (const [x, y0, y1] of [
      [558, LIP, LEDGE],
      [642, LIP, LEDGE],
      [548, LEDGE, POOL],
      [608, LEDGE, POOL],
      [668, LEDGE, POOL],
    ]) {
      D.kit(0);
      D.line(
        [
          [x, y0],
          [x, y1],
        ],
        1,
        {angle: 0},
      );
    }
    // pale blue behind the falling water, the upper part narrower than the lower
    for (let x = 520; x <= 680; x += 20) {
      D.kit(1);
      D.line(
        [
          [x, LIP + 4],
          [x, LEDGE + 10],
        ],
        0.5,
        {angle: 0},
      );
    }
    for (let x = 492; x <= 724; x += 20) {
      D.kit(1);
      D.line(
        [
          [x, LEDGE],
          [x, POOL + 8],
        ],
        0.5,
        {angle: 0},
      );
    }
    const fall = (x: number, y0: number, y1: number, out: number, press: number) => {
      const p: Point[] = [[x - Math.sign(out) * 5, y0 - 7]];
      for (let t = 0; t <= 1.001; t += 0.125) p.push([x + out * Math.sqrt(t), y0 + (y1 - y0) * t]);
      D.kit(2);
      D.line(p, press, {part: 'edge', angle: 0});
    };
    for (const [x, out, press] of [
      [524, -7, 0.3],
      [541, -4, 0.55],
      [562, -2, 0.35],
      [589, 1, 0.6],
      [611, 1, 0.3],
      [636, 3, 0.6],
      [655, 4, 0.35],
      [675, 7, 0.45],
    ])
      fall(x, LIP + 4 + D.jitter(3), LEDGE + D.jitter(12), out, press);
    for (const [x, y, out, press] of [
      [500, 566, -10, 0.45],
      [519, 556, -8, 0.6],
      [545, 552, -4, 0.3],
      [606, 556, 0, 0.55],
      [628, 550, 1, 0.3],
      [650, 560, 3, 0.6],
      [676, 558, 6, 0.4],
      [698, 572, 8, 0.6],
      [718, 580, 9, 0.4],
    ])
      fall(x, y, POOL + D.jitter(6), out, press);
    // foam: a broken row on the ledge, a mound where the water lands
    D.kit(2);
    for (let i = 0; i < 34; i++) {
      const x = 502 + i * 6.4;
      D.dab(x, LEDGE + 8 + Math.sin(x / 23) * 9 + D.jitter(5), 0.4, {angle: D.jitter(1), part: 'corner'});
      if (i % 9 === 8) D.reload();
    }
    for (let i = 0; i < 110; i++) {
      if (i % 10 === 0) D.kit(2);
      const u = D.random() * 2 - 1;
      D.dab(608 + u * 150, POOL + 16 - D.random() * 44 * (1 - u * u * 0.8), 0.55, {angle: D.jitter(1.2), part: 'corner'});
    }
    // mist
    for (let x = 470, i = 0; x <= 750; x += 24, i++) {
      if (i % 4 === 0) D.kit(3);
      D.dab(x, POOL - 34 + D.jitter(10), 0.35, {angle: D.jitter(0.8)});
    }
  },
  rocks(D) {
    for (const r of FACE_LEFT) slab(D, r, 1);
    for (const r of FACE_RIGHT) slab(D, r, -1);
    for (const r of LOOSE) {
      stone(D, 3, r);
      light(D, r, r[0] < 610 ? 1 : -1);
    }
  },
  ripples(D) {
    const arc = (kit: number, x: number, y: number, w: number, sag: number, press: number) => {
      const p: Point[] = [];
      for (let t = -1; t <= 1.01; t += 0.2) p.push([x + (t * w) / 2, y + sag * (1 - t * t) + D.jitter(0.8)]);
      D.kit(kit);
      D.line(p, press);
    };
    for (const [x, y, w] of LOOSE) {
      arc(0, x, y + 2, w * 1.12, 5, 0.8);
      arc(0, x + w * 0.1, y + 11, w * 0.8, 4, 0.4);
    }
    for (let i = 0; i < 16; i++) {
      const y = 736 + i * 8.6,
        spread = 60 + (y - 730) * 1.1;
      arc(0, 612 + D.jitter(spread), y, 26 + D.random() * 70, 2, 0.2 + 0.25 * D.random());
    }
  },
  tree(D) {
    const T: Point[] = [
      [150, 360],
      [158, 280],
      [150, 190],
      [164, 90],
      [158, -20],
    ];
    D.kit(0);
    taper(D, T, 54, 30, 0.9);
    D.kit(0);
    taper(
      D,
      [
        [156, 170],
        [210, 120],
        [262, 96],
        [320, 40],
      ],
      14,
      5,
    );
    D.kit(0);
    taper(
      D,
      [
        [156, 220],
        [104, 170],
        [70, 110],
        [20, 80],
      ],
      13,
      5,
    );
    // bark: broken lines on the side of the light
    for (let i = 0; i < 60; i++) {
      const y = 350 - D.random() * 360,
        x = heightAt(
          [...T].reverse().map(([a, b]) => [b, a] as Point),
          y,
        ),
        side = D.random() ** 0.7;
      D.kit(1);
      D.line(
        [
          [x - 6 + side * 24, y],
          [x - 7 + side * 24 + D.jitter(2), y - 14 - D.random() * 30],
        ],
        0.3 + 0.4 * side,
      );
    }
    leaves(D, 2, 0.6, [
      [60, 40, 110, 60, 60],
      [200, 20, 110, 46, 50],
      [330, 26, 70, 40, 30],
      [30, 130, 60, 40, 26],
      [290, 90, 50, 26, 16],
    ]);
    leaves(D, 3, 0.5, [
      [90, 24, 90, 40, 26],
      [226, 14, 90, 30, 26],
      [340, 18, 56, 30, 18],
      [40, 118, 46, 26, 12],
      [298, 80, 40, 18, 9],
    ]);
  },
  leaves(D) {
    const TOPS: Rock[] = [
      [40, 330, 90, 64],
      [150, 350, 84, 50],
      [250, 360, 80, 54],
      [345, 388, 74, 44],
      [428, 408, 60, 38],
      [488, 424, 32, 24],
      [1160, 368, 96, 62],
      [1050, 378, 84, 52],
      [945, 400, 82, 50],
      [850, 406, 72, 46],
      [768, 418, 62, 36],
      [706, 428, 34, 22],
    ];
    const LOW: Rock[] = [
      [40, 900, 170, 130],
      [190, 920, 130, 80],
      [1170, 900, 170, 140],
      [1020, 925, 130, 76],
    ];
    D.kit(0);
    for (const b of [...TOPS, ...LOW]) bush(D, ...b, Math.round((b[2] * b[3]) / 130) + 12, 0.8);
    // moss on the shoulders of a few boulders
    const crown = (kit: number, [x, y, w, h]: Rock, n: number, press: number) => {
      const lit = x < 600 ? 1 : -1;
      D.kit(kit);
      for (let i = 0; i < n; i++) {
        const a = Math.PI / 2 - lit * (0.35 + D.jitter(0.95)),
          q = 0.55 + 0.42 * D.random();
        D.dab(x + Math.cos(a) * w * q, y - Math.sin(a) * h * q, press, {angle: D.jitter(1.2)});
        if (i % 6 === 5) D.reload();
      }
    };
    TOPS.forEach((b, i) => crown(i % 5 === 1 ? 2 : 1, b, Math.round(b[2] / 4), 0.5));
    LOW.forEach((b, i) => crown(i % 2 ? 1 : 2, b, 30, 0.5));
  },
};
