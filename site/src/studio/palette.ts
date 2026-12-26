import {PALETTE} from '../data/palette.ts';
import type {MixKey} from '../data/paints.ts';
import {ABSORBANCE, PARTS, ReliefSurface, shares, type Rgb} from '../engine/index.ts';
import type {PaintLoad} from './hand.ts';

const {width: WIDTH, height: HEIGHT, first, apart} = PALETTE;

export interface Pile {
  key: MixKey;
  x: number;
  y: number;
}

/** Where each pile stands, in the order that they are read. */
export const PILES: Pile[] = PALETTE.rows.flatMap((row, r) =>
  row.map((key, i) => ({key, x: first.x + i * apart.x, y: first.y + r * apart.y})),
);

const RADIUS = 31,
  HEIGHT_OF_PILE = 5.6;
const REACH = 40, // a tap this close to a pile takes from the pile
  SPOT = 20, // elsewhere it takes from a spot of this radius
  TAKEN = 0.15, // a brush takes this share of its load out of the paint, so that a pile lasts for several loads
  MOST = 0.6, // of the paint there, in one tap
  LEAST = 20, // thickness added up over the spot: less than this counts as no paint
  LOW = 0.35; // a pile lower than this share of a new one is filled up before paint is taken

const COUNT = PARTS.length;

/* The mixing palette: a second wet surface, with a pile of every paint. Height is the amount of paint. */
export class Palette {
  readonly surface: ReliefSurface;
  touched = false; // has it been used since the page opened?
  #parts: Float32Array; // surface.parts, which the palette always records
  #full = new Map<MixKey, number>(); // the amount of paint in each new pile
  #before: {thick: Float32Array; colour: Float32Array; parts: Float32Array} | null = null; // the paint before the last reset, until the palette is used again

  constructor(element: HTMLCanvasElement) {
    this.surface = new ReliefSurface(element, WIDTH, HEIGHT, PALETTE.ground, PALETTE.weave);
    this.surface.grab = 7; // brushes load faster from piles than from the canvas
    this.#parts = this.surface.recordParts();
    this.#fresh();
  }

  /** Scrapes clean and puts out new piles. restore() brings the old paint back. */
  reset() {
    const {thick, colour} = this.surface;
    this.#before = {thick: thick.slice(), colour: colour.slice(), parts: this.#parts.slice()};
    this.#fresh();
  }
  get canRestore() {
    return this.#before != null;
  }
  restore() {
    if (!this.#before) return;
    this.surface.thick.set(this.#before.thick);
    this.surface.colour.set(this.#before.colour);
    this.#parts.set(this.#before.parts);
    this.#before = null;
    this.surface.redrawAll();
  }
  /** The palette was used after a reset, so there is nothing to bring back. */
  used() {
    this.touched = true;
    this.#before = null;
  }

  #fresh() {
    this.surface.clear();
    for (const pile of PILES) this.#putOut(pile);
    for (const {key, x, y} of PILES) this.#full.set(key, this.#sum(x, y, REACH).amount);
  }

  /** Takes paint for one load. Returns null where there is no paint. The paint gets lower.
      @param load the load wanted   @param room the paint a full load needs, from Brush.room */
  take(x: number, y: number, load: number, room: number): PaintLoad | null {
    const pile = PILES.find(p => Math.hypot(p.x - x, p.y - y) < REACH);
    let found;
    if (pile) {
      found = this.#sum(pile.x, pile.y, REACH);
      if (found.amount < this.#full.get(pile.key)! * LOW) {
        this.#putOut(pile);
        found = this.#sum(pile.x, pile.y, REACH);
      }
    } else found = this.#sum(x, y, SPOT);
    if (found.amount < LEAST) return null;
    this.used();
    const wanted = load * room * TAKEN,
      share = Math.min(MOST, wanted / found.amount),
      spot: [number, number, number] = pile ? [pile.x, pile.y, REACH] : [x, y, SPOT];
    this.#each(...spot, p => (this.surface.thick[p] *= 1 - share));
    this.#changed(spot[0], spot[1]);
    return {colour: found.colour, parts: found.parts, amount: pile ? load : (load * share * found.amount) / wanted};
  }

  /** What the paint at one point is mixed from, or null. */
  at(x: number, y: number) {
    const found = this.#sum(x, y, 2);
    return found.amount > 1 ? found : null;
  }

  #sum(x: number, y: number, radius: number): PaintLoad {
    const {thick, colour} = this.surface,
      parts = this.#parts,
      found: PaintLoad = {amount: 0, colour: [0, 0, 0], parts: new Float32Array(COUNT)};
    this.#each(x, y, radius, p => {
      const t = thick[p];
      if (t < 0.02) return;
      found.amount += t;
      for (let k = 0; k < 3; k++) found.colour[k] += colour[p * 3 + k] * t;
      for (let k = 0; k < COUNT; k++) found.parts[k] += parts[p * COUNT + k] * t;
    });
    const total = found.amount || 1;
    found.colour = found.colour.map(v => v / total) as Rgb;
    found.parts = found.parts.map(v => v / total);
    return found;
  }

  #each(x: number, y: number, radius: number, fn: (p: number, dx: number, dy: number) => void) {
    const x0 = Math.max(0, Math.ceil(x - radius)),
      y0 = Math.max(0, Math.ceil(y - radius)),
      x1 = Math.min(WIDTH - 1, x + radius),
      y1 = Math.min(HEIGHT - 1, y + radius);
    for (let py = y0; py <= y1; py++)
      for (let px = x0; px <= x1; px++) if (Math.hypot(px - x, py - y) <= radius) fn(py * WIDTH + px, px - x, py - y);
  }

  #changed(x: number, y: number) {
    this.surface.mark(x - REACH, y - REACH, x + REACH + 1, y + REACH + 1);
  }

  /** Adds a pile of one paint, mixed into whatever is there. */
  #putOut({key, x, y}: Pile) {
    const {thick, colour} = this.surface,
      parts = this.#parts,
      own = ABSORBANCE[key],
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
