import {MOST_PAINTS, PALETTE} from '../data/palette.ts';
import {LIQUID, type MixKey, type PaintKey} from '../data/paints.ts';
import {ABSORPTION, ReliefSurface, shareOf, shares, SLOTS, type Mixes, type Rgb} from '../engine/index.ts';
import type {PaintLoad} from './hand.ts';
import {AMOUNT, pileShape} from './pile-shape.ts';
import type {SettingsStore} from './settings.ts';

const {width: WIDTH, height: HEIGHT, first, columns, down} = PALETTE;

/** All the paint on the palette. */
export interface PaletteState extends Mixes {
  thick: Float32Array;
  colour: Float32Array;
  /** the paints that are set out */
  paints: readonly PaintKey[];
}
export interface Pile {
  key: MixKey;
  x: number;
  y: number;
}

const ORDER = PALETTE.rows.flat();
/** The paints of a choice that can be set out, in the order of the palette. All that the palette starts with if there are none. */
export function settable(paints: readonly PaintKey[]): readonly PaintKey[] {
  const known = ORDER.filter(key => paints.includes(key)).slice(0, MOST_PAINTS);
  return known.length ? known : PALETTE.standard;
}
const same = (a: readonly PaintKey[], b: readonly PaintKey[]) => a.join() === b.join();

/** How many piles stand in each row, and the distance between them. */
function spread(count: number) {
  const across = Math.max(columns.least, Math.ceil(count / 2));
  return {across, apart: (PALETTE.last - first.x) / (across - 1)};
}
/** Where each pile stands, in the order that they are read. A row that would be too long gives paints to the other one. */
function pilesFor(paints: readonly PaintKey[]): Pile[] {
  const {across, apart} = spread(paints.length + 1),
    own = paints.filter(key => PALETTE.rows[0].includes(key)).length,
    back = Math.min(across, Math.max(own, paints.length + 1 - across)),
    rows: MixKey[][] = [paints.slice(0, back), [LIQUID, ...paints.slice(back)]],
    place = (key: MixKey, row: number, x: number) => ({key, x: Math.round(first.x + x), y: first.y + row * down});
  return [
    ...rows.flatMap((row, r) => row.map((key, i) => place(key, r, i * apart))),
    ...PALETTE.mediums.flatMap((key, i) => (key ? [place(key, 2, i * ((PALETTE.last - first.x) / (columns.most - 1)))] : [])),
  ];
}

const REACH = 40, // a tap this close to a pile takes from the pile
  SPOT = 20, // elsewhere it takes from a spot of this radius
  TAKEN = 0.15, // a brush takes this share of its load out of the paint, so that a pile lasts for several loads
  MOST = 0.6, // of the paint there, in one tap
  LEAST = 20, // thickness added up over the spot: less than this counts as no paint
  LOW = 0.35; // a pile lower than this share of a new one is filled up before paint is taken

const PAINTS_END = first.y + down + REACH; // the two rows of paints end here
const SHAPES: ReturnType<typeof pileShape>[] = [];

/* The mixing palette: a second wet surface, with a pile of every paint. Height is the amount of paint. */
export class Palette {
  readonly surface: ReliefSurface;
  touched = false; // has it been used? Also true if the paint is from an earlier visit
  revision = 0; // goes up when the paint has changed, once for each stroke, tap or reset, or another palette was loaded
  onChange = () => {}; // one listener, called at the same moments
  piles!: Pile[];
  #paints!: readonly PaintKey[];
  #settings: SettingsStore;
  #parts: Float32Array; // surface.parts, which the palette always records
  #before: PaletteState | null = null; // the paint before the last reset, until the palette is used again

  constructor(element: HTMLCanvasElement, settings: SettingsStore) {
    this.#settings = settings;
    this.surface = new ReliefSurface(element, WIDTH, HEIGHT, PALETTE.ground, PALETTE.weave);
    this.surface.grab = 7; // brushes load faster from piles than from the canvas
    this.#parts = this.surface.recordParts();
    this.#arrange(settable(settings.get('paints')));
    this.#fresh();
  }

  /** Scrapes clean and puts out new piles. restore() brings the old paint back. */
  reset() {
    this.#remember();
    this.#fresh();
    this.#revise();
  }
  /** The paints that are set out, in the order of the palette. */
  get paints() {
    return this.#paints;
  }
  /** The distance between two piles of a row. */
  get apart() {
    return spread(this.#paints.length + 1).apart;
  }
  /** Sets out other paints, in new piles. What lies in front of the two rows of paints stays. restore() takes it back. */
  setOut(paints: readonly PaintKey[]) {
    const wanted = settable(paints);
    if (same(wanted, this.#paints)) return;
    this.#remember();
    this.#exchange(wanted);
    this.#settings.set('paints', [...wanted]);
    this.touched = true;
    this.#revise();
  }
  get canRestore() {
    return this.#before != null;
  }
  restore() {
    if (!this.#before) return;
    this.#show(this.#before);
    this.#settings.set('paints', [...this.#paints]);
    this.#before = null;
    this.#revise();
  }
  /** The live paint. Copy it before anything changes it. */
  state(): PaletteState {
    const {thick, colour} = this.surface;
    return {thick, colour, parts: this.#parts, slots: this.surface.slots, paints: this.#paints};
  }
  /** Shows the paint of an earlier visit. If other paints were chosen since, they are set out. */
  load(state: PaletteState) {
    const wanted = this.#paints;
    this.revision++;
    this.#show(state);
    if (!same(wanted, this.#paints)) this.#exchange(wanted);
  }
  #remember() {
    const {thick, colour} = this.surface;
    this.#before = {
      thick: thick.slice(),
      colour: colour.slice(),
      parts: this.#parts.slice(),
      slots: this.surface.slots,
      paints: this.#paints,
    };
  }
  #show({thick, colour, parts, slots, paints}: PaletteState) {
    this.#arrange(settable(paints));
    this.surface.thick.set(thick);
    this.surface.colour.set(colour);
    this.#parts.set(parts);
    this.surface.slots = slots;
    this.#addMediums();
    this.touched = true;
    this.surface.redrawAll();
  }
  #arrange(paints: readonly PaintKey[]) {
    this.#paints = paints;
    this.piles = pilesFor(paints);
  }
  /** Clears the two rows and puts out other paints there. */
  #exchange(paints: readonly PaintKey[]) {
    this.surface.thick.fill(0, 0, WIDTH * (PAINTS_END + 1));
    this.surface.mark(0, 0, WIDTH, PAINTS_END + 1);
    this.#arrange(paints);
    this.surface.admit(paints);
    for (const pile of this.piles) if (pile.y < PAINTS_END) this.#putOut(pile);
  }
  /** Puts out each medium in the place of the paint there, if it has none: a palette from before version 3.0.0. */
  #addMediums() {
    for (const pile of this.piles) {
      if (!PALETTE.mediums.includes(pile.key)) continue;
      const found = this.#sum(pile.x, pile.y, REACH);
      if (found.amount * shareOf(found, pile.key) > LEAST) continue;
      this.#each(pile.x, pile.y, REACH, p => (this.surface.thick[p] = 0));
      this.#putOut(pile);
    }
  }
  #revise() {
    this.revision++;
    this.onChange();
  }
  /** The palette was used after a reset, so there is nothing to bring back. */
  used() {
    this.touched = true;
    this.#before = null;
    this.#revise();
  }

  #fresh() {
    this.surface.clear();
    for (const pile of this.piles) this.#putOut(pile);
  }

  /** Takes paint for one load. Returns null where there is no paint. The paint gets lower.
      @param load the load wanted   @param room the paint a full load needs, from Brush.room */
  take(x: number, y: number, load: number, room: number): PaintLoad | null {
    const pile = this.piles.find(p => Math.hypot(p.x - x, p.y - y) < REACH);
    let found;
    if (pile) {
      found = this.#sum(pile.x, pile.y, REACH);
      if (found.amount < AMOUNT * LOW) {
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
    return {...found, amount: pile ? load : (load * share * found.amount) / wanted};
  }

  /** What the paint at one point is mixed from, or null. */
  at(x: number, y: number) {
    const found = this.#sum(x, y, 2);
    return found.amount > 1 ? found : null;
  }

  #sum(x: number, y: number, radius: number): PaintLoad {
    const {thick, colour} = this.surface,
      parts = this.#parts,
      found: PaintLoad = {amount: 0, colour: [0, 0, 0], parts: new Float32Array(SLOTS), slots: this.surface.slots};
    this.#each(x, y, radius, p => {
      const t = thick[p];
      if (t < 0.02) return;
      found.amount += t;
      for (let k = 0; k < 3; k++) found.colour[k] += colour[p * 3 + k] * t;
      for (let k = 0; k < SLOTS; k++) found.parts[k] += parts[p * SLOTS + k] * t;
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
  #putOut(pile: Pile) {
    const {key, x, y} = pile,
      index = this.piles.indexOf(pile),
      {thick, colour} = this.surface,
      parts = this.#parts,
      own = ABSORPTION[key],
      shape = (SHAPES[index] ??= pileShape(index));
    this.surface.admit([key]);
    const {parts: ownParts} = shares({[key]: 1}, this.surface.slots);
    this.#each(x, y, REACH, (p, dx, dy) => {
      const more = shape(dx, dy);
      if (more <= 0) return;
      const f = more / (thick[p] + more);
      for (let k = 0; k < 3; k++) colour[p * 3 + k] += (own[k] - colour[p * 3 + k]) * f;
      for (let k = 0; k < SLOTS; k++) parts[p * SLOTS + k] += (ownParts[k] - parts[p * SLOTS + k]) * f;
      thick[p] += more;
    });
    this.#changed(x, y);
  }
}
