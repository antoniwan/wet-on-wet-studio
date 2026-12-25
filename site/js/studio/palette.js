import {ABSORBANCE, PAINTS, Surface} from '../engine/index.js';

const WIDTH = 640,
  HEIGHT = 400;
/** Seven piles along the top, three down each side, so the middle stays free for mixing. */
const pilePlace = i => (i < 7 ? [50 + i * 90, 36] : i < 10 ? [40, 125 + (i - 7) * 95] : [600, 125 + (i - 10) * 95]);

/* The mixing palette: a second wet surface with a pile of every paint. */
export class Palette {
  constructor(element) {
    this.surface = new Surface(element, WIDTH, HEIGHT, '#dedcd6', 0.012);
    this.surface.grab = 7; // brushes load faster from piles than from the canvas
    this.squeeze();
  }

  /** Scrapes clean and puts out fresh piles. */
  squeeze() {
    const S = this.surface;
    S.clear();
    Object.keys(PAINTS).forEach((key, i) => {
      const [x, y] = pilePlace(i),
        R = key === 'white' ? 34 : 27;
      for (let dy = -R; dy <= R; dy++)
        for (let dx = -R; dx <= R; dx++) {
          const px = x + dx,
            py = y + dy;
          if (px < 0 || py < 0 || px >= WIDTH || py >= HEIGHT) continue;
          const a = Math.atan2(dy, dx),
            q = Math.hypot(dx, dy) / (R * (1 + 0.1 * Math.sin(a * 3 + x) + 0.06 * Math.sin(a * 7 + y)));
          if (q >= 1) continue;
          const p = py * WIDTH + px;
          S.thick[p] = 4.5 * Math.sqrt(1 - q * q) + 0.35 * Math.sin(Math.hypot(dx - 4, dy - 4) * 0.75) * (1 - q);
          S.colour.set(ABSORBANCE[key], p * 3);
        }
    });
    S.redrawAll();
  }
}
