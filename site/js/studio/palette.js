import {LIQUID, PARTS, ReliefSurface, shares, mix} from '../engine/index.js';

const WIDTH = 720,
  HEIGHT = 480;

/** Two rows of seven piles at the back. The space in front of them is for mixing. */
const ROWS = [
  ['white', 'cad', 'indian', 'ochre', 'red', 'crimson', 'sienna'],
  [LIQUID, 'sap', 'pgreen', 'pblue', 'prus', 'vandyke', 'black'],
];
const RADIUS = 31,
  HEIGHT_OF_PILE = 5.6;
/** Where each pile stands, in the order that they are read. */
export const PILES = ROWS.flatMap((row, r) => row.map((key, i) => ({key, x: 54 + i * 102, y: 66 + r * 122})));

const REACH = 40, // a tap this close to a pile takes from the pile
  SPOT = 20, // elsewhere it takes from a spot of this radius
  TAKEN = 0.15, // a brush takes this share of its load out of the paint, so that a pile lasts for several loads
  MOST = 0.6, // of the paint there, in one tap
  LEAST = 20, // thickness added up over the spot: less than this counts as no paint
  LOW = 0.35; // a pile lower than this share of a new one is filled up before paint is taken

const COUNT = PARTS.length;

/* The mixing palette: a second wet surface, with a pile of every paint. Height is the amount of paint. */
export class Palette {
  #before = null; // the paint before the last reset, until the palette is used again

  constructor(element) {
    this.surface = new ReliefSurface(element, WIDTH, HEIGHT, '#dedcd6', 0.012);
    this.surface.grab = 7; // brushes load faster from piles than from the canvas
    this.surface.recordParts();
    this.#fresh();
  }

  /** Scrapes clean and puts out new piles. restore() brings the old paint back. */
  reset() {
    const {thick, colour, parts} = this.surface;
    this.#before = {thick: thick.slice(), colour: colour.slice(), parts: parts.slice()};
    this.#fresh();
  }
  get canRestore() {
    return this.#before != null;
  }
  restore() {
    if (!this.#before) return;
    for (const key in this.#before) this.surface[key].set(this.#before[key]);
    this.#before = null;
    this.surface.redrawAll();
  }
  /** The palette was used after a reset, so there is nothing to bring back. */
  used() {
    this.#before = null;
  }

  #fresh() {
    this.surface.clear();
    for (const pile of PILES) this.#putOut(pile);
    this.fresh = Object.fromEntries(PILES.map(p => [p.key, this.#sum(p.x, p.y, REACH).amount]));
    this.surface.span = null;
  }

  /** Takes paint for one load. Returns {colour, parts, amount}, or null where there is no paint. The paint gets lower.
      @param load the load wanted   @param room the paint a full load needs, from Brush.room */
  take(x, y, load, room) {
    const pile = PILES.find(p => Math.hypot(p.x - x, p.y - y) < REACH);
    let found;
    if (pile) {
      found = this.#sum(pile.x, pile.y, REACH);
      if (found.amount < this.fresh[pile.key] * LOW) {
        this.#putOut(pile);
        found = this.#sum(pile.x, pile.y, REACH);
      }
    } else found = this.#sum(x, y, SPOT);
    if (found.amount < LEAST) return null;
    this.used();
    const wanted = load * room * TAKEN,
      share = Math.min(MOST, wanted / found.amount),
      spot = pile ? [pile.x, pile.y, REACH] : [x, y, SPOT];
    this.#each(...spot, p => (this.surface.thick[p] *= 1 - share));
    this.#changed(spot[0], spot[1]);
    return {colour: found.colour, parts: found.parts, amount: pile ? load : (load * share * found.amount) / wanted};
  }

  /** What the paint at one point is mixed from: {colour, parts}, or null. */
  at(x, y) {
    const found = this.#sum(x, y, 2);
    return found.amount > 1 ? found : null;
  }

  #sum(x, y, radius) {
    const {thick, colour, parts} = this.surface,
      found = {amount: 0, colour: [0, 0, 0], parts: new Float32Array(COUNT)};
    this.#each(x, y, radius, p => {
      const t = thick[p];
      if (t < 0.02) return;
      found.amount += t;
      for (let k = 0; k < 3; k++) found.colour[k] += colour[p * 3 + k] * t;
      for (let k = 0; k < COUNT; k++) found.parts[k] += parts[p * COUNT + k] * t;
    });
    const total = found.amount || 1;
    found.colour = found.colour.map(v => v / total);
    found.parts = found.parts.map(v => v / total);
    return found;
  }

  #each(x, y, radius, fn) {
    const S = this.surface,
      x0 = Math.max(0, Math.ceil(x - radius)),
      y0 = Math.max(0, Math.ceil(y - radius)),
      x1 = Math.min(WIDTH - 1, x + radius),
      y1 = Math.min(HEIGHT - 1, y + radius);
    for (let py = y0; py <= y1; py++)
      for (let px = x0; px <= x1; px++) if (Math.hypot(px - x, py - y) <= radius) fn(py * WIDTH + px, px - x, py - y);
  }

  #changed(x, y) {
    this.surface.mark(x - REACH, y - REACH, x + REACH + 1, y + REACH + 1);
  }

  /** Adds a pile of one paint, mixed into whatever is there. */
  #putOut({key, x, y}) {
    const {thick, colour, parts} = this.surface,
      own = mix({[key]: 1}),
      ownParts = shares({[key]: 1});
    this.#each(x, y, REACH, (p, dx, dy) => {
      const a = Math.atan2(dy, dx),
        q = Math.hypot(dx, dy) / (RADIUS * (1 + 0.07 * Math.sin(a * 3 + x) + 0.04 * Math.sin(a * 7 + y)));
      if (q >= 1) return;
      const more = Math.max(0, HEIGHT_OF_PILE * (1 - q * q) + 0.35 * Math.sin(Math.hypot(dx - 4, dy - 4) * 0.6) * (1 - q)),
        f = more / (thick[p] + more || 1);
      for (let k = 0; k < 3; k++) colour[p * 3 + k] += (own[k] - colour[p * 3 + k]) * f;
      for (let k = 0; k < COUNT; k++) parts[p * COUNT + k] += (ownParts[k] - parts[p * COUNT + k]) * f;
      thick[p] += more;
    });
    this.#changed(x, y);
  }
}
