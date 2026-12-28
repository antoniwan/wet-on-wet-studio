import type {ToolPart} from '../data/hold.ts';
import type {Kit} from '../data/lessons/common.ts';
import type {Mix} from '../data/paints.ts';
import {CHARCOAL, HANDLE, TOOLS, type Tool, type ToolId} from '../data/tools.ts';
import {absorb, mix, pasteClear, pasteScale, type Rgb} from './colour.ts';
import {apart, noise, random} from './random.ts';
import {scratch} from './scratch.ts';
import {
  CANVAS_PART,
  FIXED,
  IMPASTO_PART,
  LIQUID_PART,
  MEDIUM_PART,
  moveParts,
  present,
  readMixes,
  shares,
  SLOTS,
  withPaints,
  type Mixes,
  type Slots,
} from './slots.ts';
import type {Surface} from './surface.ts';

const COUNT = SLOTS;
const MAX_LOAD = 1.2,
  MAX_THICK = 2.2,
  CLEAN = 0.015, // average load below which a brush counts as clean
  CLUMP = 0.91, // width of a clump of bristles, as a share of the distance between two
  TIP_REACH = 0.75, // pressure at which the last bristles of a slanted or pointed tip touch
  TIP_UNEVEN = 0.12, // how unevenly such a tip is cut
  SLACK = 0.08, // a bristle touches at this much less pressure than its reach
  CORNER_FROM = 0.3, // share of half the width where the corner of a tool begins
  SOFT_RIM = 0.6, // a bristle's mark fades out this many px beyond its radius
  TAP_CONTACTS = 9, // a tap is this many short contacts
  TAP_STEP = 1.1, // px between them
  TAP_DEPOSIT = 0.8, // thickness that a full bristle lays in a tap
  TAP_SHORTEST = 0.35, // the shortest and longest mark of a bristle in a tap, as shares of the whole tap
  TAP_LONGEST = 1.45,
  SPONGE_CELLS = [13, 5.5, 2.8], // px across the raised parts and pores of the sponge: large, small and fine
  SPONGE_PORES = 0.42, // share of the sponge's height range that never touches
  SPONGE_ROUND = 0.16, // how much its middle stands out from its rim
  SPONGE_TILT = 0.35, // how unevenly the hand presses the sponge, as pressure
  SPONGE_DEPOSIT = 0.5, // thickness that a full sponge lays in a tap. Pressure changes mostly how many parts touch
  SPONGE_SOFT = 0.3, // it gives way, so it gets into the cloth better than a brush
  CLOTH_FOLDS = 15, // px across the folds of the rag
  CLOTH_SOFT = 0.2, // like SPONGE_SOFT, for the rag
  CLOTH_PATCH = 1.7, // how much larger a fold's mark is in a tap, so that they join
  CLOTH_CORNER = 3, // in a corner of the rag, a finger presses the cloth: it lifts this many times more
  /* Impasto medium gives paint body, 0 to 1. With full body: */
  FULL_BODY = 0.5, // share of the medium that gives it
  BODY_THICK = 4, // the thickest that it gets, in place of MAX_THICK. Saved paintings hold no more than 4.09
  BODY_MORE = 3.5, // how much more a brush holds and lays, as a share of the usual amount
  BODY_GRIPS = 0.85, // it sits on thick wet paint, where firm paint slides off
  BODY_COVERS = 0.6, // how much less of the paint below shows in it
  BODY_STAYS = 0.7, // how much less it is dragged and flattened
  FURROW = 6, // px from one furrow of a stroke to the next
  FURROW_DEEP = 0.85, // how deep they are, as a share of the paint laid
  FURROW_SEED = 23,
  STICK_RATE = 0.3, // share of the film that one contact of a stick leaves at full pressure
  STICK_GRAIN = 0.3, // how gradually it fades out in the hollows of the cloth
  STICK_PATCHES = 0.24, // how much that differs from place to place
  RUBBED_IN = 0.45, // how much of a thin film a clean brush gets into the hollows of the cloth
  STICK_END = 0.75, // share of half its length where the end of a stick begins, for the drawing of its tip
  SPARE = 14, // px marked as changed around a contact on the palette, whose picture also depends on paint nearby
  THINS = 0.9; // how thin liquid white and clear medium make paint, by their share of the mix

/** On its edge, a tool touches with this share of its depth. */
export const EDGE_DEPTH = 0.18;

export const isKnife = (id: ToolId) => TOOLS[id].shape === 'knife';
/** A stick of charcoal: it holds no paint and never runs out. */
export const isStick = (id: ToolId) => TOOLS[id].shape === 'stick';
const CHAR = absorb(CHARCOAL.hex);
/** The rag holds no paint. It only takes paint off. */
export const isCloth = (id: ToolId) => TOOLS[id].shape === 'cloth';
/** Which parts a tool has. A knife is already an edge, charcoal has a tip and a side, and only brushes have a handle to
    scratch with. */
export const canHold = (id: ToolId, part: ToolPart) =>
  part === 'handle' ? ['flat', 'oval', 'fan'].includes(TOOLS[id].shape) : part !== 'edge' || !(isKnife(id) || isStick(id));
/** Width of the end of a brush's handle, px. A larger brush has a thicker one. */
export const handleWidth = ({width}: Tool) => HANDLE.width + HANDLE.grows * width;

const liftedParts = new Float32Array(COUNT), // working space for one bristle, reused to avoid allocation
  metParts = new Float32Array(COUNT);

/** The paint in every bristle at one moment. */
export interface BrushPaint {
  colour: Float32Array;
  parts: Float32Array;
  slots?: Slots; // missing on brushes stored before version 3.12.0
  load: Float32Array;
  thin: number;
}
/** How one contact differs from a full contact of a stroke. */
export interface ContactOptions {
  /** set in a tap: how far the tap has come, 0 to 1 */
  tap?: number;
  /** in a stroke, the part of a full contact that this one stands for */
  share?: number;
  /** in a stroke, how far the brush moves until the next contact, px. The bristles do not all touch at the same moment. */
  move?: readonly [number, number];
}
/** Some paint: its colour and what it is mixed from. */
export interface PaintSample extends Mixes {
  colour: Rgb;
}

/** Strength of a bristle's mark, by the distance from its centre as a share of its reach. */
const markStrength = (distance: number) => (distance >= 1 ? 0 : Math.min(1, (1 - distance) * 1.7));
/** A knife's paint covers fully, down to this strength of its mark. Below it, it covers less, so the edge is smooth. */
const KNIFE_RIM = 0.3;
/** The same by the square of the distance, which saves a square root for every pixel. */
const STRENGTH_SIZE = 1024,
  STRENGTH = Float32Array.from({length: STRENGTH_SIZE + 1}, (_, i) => markStrength(Math.sqrt((i + 0.5) / STRENGTH_SIZE)));

/* A brush or knife. Every bristle holds its own colour and load. On contact it drags wet paint along, lifts some,
   then lays some down. */
export class Brush {
  readonly id: ToolId;
  readonly tool: Tool;
  readonly u: Float32Array; // bristle position across the brush, px
  readonly v: Float32Array; // and along its depth
  readonly reach: Float32Array; // pressure needed before this bristle touches
  readonly uneven: Float32Array; // how much paint this bristle takes
  readonly furrow: Float32Array; // how much body paint it lays, against the others: this makes the furrows of a stroke
  readonly late: Float32Array; // when it touches, as a share of the way between two contacts
  readonly colour: Float32Array; // paint held
  readonly parts: Float32Array; // what that paint is mixed from, as shares
  slots = FIXED; // the paints that the shares stand for: see slots.ts
  readonly load: Float32Array;
  readonly dragging: Uint8Array; // which bristles are dragging canvas paint, apart from their load
  thin = 0; // 0 firm paint, about 1 inky
  version = 0; // goes up whenever the paint on the brush may have changed

  #dragColour: Float32Array; // canvas paint being dragged
  #dragParts: Float32Array; // only on a surface that records its mixes
  #dragThick: Float32Array;
  #dragMedium: Float32Array; // share of clear medium in it, on a surface that does not record its mixes
  #hit: Uint8Array; // which bristles land in this tap, and how far they splay
  #splayX: Float32Array;
  #splayY: Float32Array;
  #tapLength: Float32Array; // how much of a tap each bristle takes part in
  #edge: Float32Array; // where a knife's edge lets go of paint
  #depositRate: number;
  #pickupRate: number;
  #smearRate: number;
  #dragRate: number;
  #capacity: number;

  constructor(id: ToolId) {
    const T = TOOLS[id],
      n = T.bristles;
    this.id = id;
    this.tool = T;
    this.u = new Float32Array(n);
    this.v = new Float32Array(n);
    this.reach = new Float32Array(n);
    this.uneven = new Float32Array(n);
    this.late = new Float32Array(n);
    this.colour = new Float32Array(n * 3);
    this.parts = new Float32Array(n * COUNT);
    this.load = new Float32Array(n);
    this.dragging = new Uint8Array(n);
    this.#dragColour = new Float32Array(n * 3);
    this.#dragParts = new Float32Array(n * COUNT);
    this.#dragThick = new Float32Array(n);
    this.#dragMedium = new Float32Array(n);
    this.#hit = new Uint8Array(n);
    this.#splayX = new Float32Array(n);
    this.#splayY = new Float32Array(n);
    this.#tapLength = new Float32Array(n);
    this.#placeBristles();
    this.furrow = this.#furrows();
    if (T.shape === 'stick') {
      this.load.fill(1);
      for (let i = 0; i < n; i++) this.colour.set(CHAR, i * 3);
    }
    this.#edge = noise(n, 1, 6);
    for (let i = 0; i < n; i++) this.#edge[i] = Math.min(1, Math.max(0, this.#edge[i] * 1.3 - 0.15));

    let area = 0;
    const rim = T.radius + SOFT_RIM,
      R = Math.ceil(rim);
    for (let y = -R; y <= R; y++)
      for (let x = -R; x <= R; x++) {
        area += markStrength(Math.hypot(x, y) / rim);
      }
    // TOOLS speaks of one pass over a spot; a pass is this many contacts
    const contacts = (n * area) / (T.width * T.spacing);
    this.#depositRate = T.deposit / contacts;
    this.#pickupRate = 1 - (1 - T.pickup) ** (1 / contacts);
    this.#smearRate = 1 - (1 - T.smear) ** (1 / contacts);
    this.#capacity = (T.deposit * T.width * T.run) / n;
    // a bristle drags as much paint as it exchanges over the distance `carry`
    this.#dragRate = (1 - Math.exp(-T.spacing / T.carry)) / (this.#smearRate * area);
  }

  #placeBristles() {
    const T = this.tool,
      n = T.bristles;
    if (T.shape === 'sponge') {
      this.#placeSponge();
      return;
    }
    if (T.shape === 'cloth') {
      this.#placeCloth();
      return;
    }
    for (let i = 0; i < n; i++) {
      let u = 2 * random() - 1,
        v = 2 * random() - 1;
      if (T.shape === 'oval')
        while (u * u + v * v > 1) {
          u = 2 * random() - 1;
          v = 2 * random() - 1;
        }
      if (T.shape === 'knife') {
        u = -1 + (2 * (i + 0.5)) / n;
        v = 0;
      }
      if (T.clumps) u = Math.max(-1, Math.min(1, Math.round(u * T.clumps) / T.clumps + (random() - 0.5) * (CLUMP / T.clumps)));
      this.u[i] = (u * T.width) / 2;
      this.v[i] = (v * T.depth) / 2 + (T.shape === 'fan' ? 13 * u * u - 6 : 0);
      this.reach[i] = T.shape === 'knife' || T.shape === 'stick' ? 0 : random() * 0.62 * (T.shape === 'fan' ? 0.7 : 1);
      if (T.tip !== 'even') this.reach[i] = TIP_REACH * (T.tip === 'slanted' ? (1 - u) / 2 : Math.hypot(u, v)) + this.reach[i] * TIP_UNEVEN;
      this.uneven[i] = 0.45 + 1.1 * random();
      this.late[i] = random() - 0.5;
    }
  }

  /** Neighbours lay about as much, so a stroke of stiff paint shows furrows, wider than a single bristle's mark. */
  #furrows() {
    const {width} = this.tool,
      wave = apart(FURROW_SEED, () => noise(Math.ceil(width) + 1, 1, FURROW));
    return this.u.map(u => 1 + FURROW_DEEP * Math.max(-1, Math.min(1, (wave[Math.round(u + width / 2)] - 0.5) * 3)));
  }

  /** Points on the raised parts of an uneven oval. The higher a part, the less pressure it needs. */
  #placeSponge() {
    const T = this.tool,
      [large, small, fine] = SPONGE_CELLS.map(cell => noise(T.width, T.depth, cell)),
      rim = noise(T.width, T.depth, 18);
    for (let i = 0; i < T.bristles;) {
      const u = 2 * random() - 1,
        v = 2 * random() - 1,
        at = Math.floor(((v + 1) / 2) * T.depth) * T.width + Math.floor(((u + 1) / 2) * T.width),
        far = u * u + v * v,
        low = 1 - (0.25 * large[at] + 0.45 * small[at] + 0.3 * fine[at]) + SPONGE_ROUND * (far - 0.4);
      if (far > 0.35 + 0.75 * rim[at] || low > 1 - SPONGE_PORES) continue;
      this.u[i] = (u * T.width) / 2;
      this.v[i] = (v * T.depth) / 2;
      this.reach[i] = Math.max(0, (low - 0.25) / (1 - SPONGE_PORES - 0.25)) * 0.95;
      this.uneven[i] = 0.6 + 0.8 * random();
      this.late[i] = random() - 0.5;
      i++;
    }
  }

  /** Points on a bunched cloth with an uneven outline. Its folds touch first, and pressure flattens the rest. */
  #placeCloth() {
    const T = this.tool,
      folds = noise(T.width, T.depth, CLOTH_FOLDS),
      rim = noise(T.width, T.depth, 18);
    for (let i = 0; i < T.bristles;) {
      const u = 2 * random() - 1,
        v = 2 * random() - 1,
        at = Math.floor(((v + 1) / 2) * T.depth) * T.width + Math.floor(((u + 1) / 2) * T.width),
        far = u * u + v * v;
      if (far > 0.6 + 0.5 * rim[at]) continue;
      this.u[i] = (u * T.width) / 2;
      this.v[i] = (v * T.depth) / 2;
      this.reach[i] = Math.min(0.75, Math.max(0, 1 - folds[at] - 0.25 + 0.25 * far));
      this.uneven[i] = 0.6 + 0.8 * random();
      this.late[i] = random() - 0.5;
      i++;
    }
  }

  wash() {
    this.version++;
    if (this.tool.shape === 'stick') return;
    this.load.fill(0);
    this.parts.fill(0);
    this.slots = FIXED;
    this.dragging.fill(0);
    this.thin = 0;
  }

  /** Fills a clean brush with a mix, {paintKey: parts}. */
  fill(paint: Mix, amount = 1, thin = 0) {
    this.version++;
    const c = mix(paint),
      {parts: held, slots} = shares(paint);
    this.slots = slots;
    this.dragging.fill(0);
    this.thin = thin;
    for (let i = 0; i < this.load.length; i++) {
      this.load[i] = Math.min(MAX_LOAD, amount * this.uneven[i]);
      this.colour.set(c, i * 3);
      this.parts.set(held, i * COUNT);
    }
  }

  /** Mixes some paint, {colour, parts}, into what is already there. Liquid white and clear medium thin the paint. */
  add({colour: c, ...sample}: PaintSample, amount: number) {
    this.version++;
    if (this.tool.shape === 'stick') return;
    this.#admit(present(sample));
    const parts = moveParts(sample, this.slots),
      total = this.level();
    this.thin = (this.thin * total + (parts[LIQUID_PART] + parts[MEDIUM_PART]) * Math.max(THINS, this.thin) * amount) / (total + amount);
    for (let i = 0; i < this.load.length; i++) {
      const held = this.load[i],
        more = amount * this.uneven[i],
        sum = held + more;
      for (let k = 0; k < 3; k++) this.colour[i * 3 + k] = (this.colour[i * 3 + k] * held + c[k] * more) / sum;
      for (let k = 0; k < COUNT; k++) this.parts[i * COUNT + k] = (this.parts[i * COUNT + k] * held + parts[k] * more) / sum;
      this.load[i] = Math.min(MAX_LOAD, sum);
    }
  }

  /** Makes room for these paints in the record of what the brush holds. */
  #admit(keys: Slots) {
    this.#useSlots(withPaints(this.slots, keys, () => this.averageParts().parts));
  }
  #useSlots(to: Slots) {
    const {slots} = this;
    if (to === slots) return;
    for (const parts of [this.parts, this.#dragParts]) {
      const moved = moveParts({parts, slots}, to);
      if (moved !== parts) parts.set(moved);
    }
    this.slots = to;
  }

  /** Loads as a lesson kit asks: washed, then filled if the kit has paint. */
  prepare(kit: Kit) {
    this.wash();
    if (kit.mix) this.fill(kit.mix, kit.amount, kit.thin || 0);
  }

  /** Paint that a load of 1 holds: thickness added up over px. */
  get room() {
    return this.#capacity * this.tool.bristles;
  }

  /** Average load, 0 to about 1. */
  level() {
    let s = 0;
    for (const v of this.load) s += v;
    return s / this.load.length;
  }

  get clean() {
    return this.level() < CLEAN;
  }

  /** Does any bristle hold impasto medium? */
  get hasBody() {
    for (let i = 0, o = IMPASTO_PART; i < this.load.length; i++, o += COUNT) if (this.parts[o] > 0.05 && this.load[i] > 0.03) return true;
    return false;
  }
  /** Does any bristle hold paint that lets something show through? */
  get #glazes() {
    for (let i = 0, o = 0; i < this.load.length; i++, o += COUNT) if (this.load[i] > 0.001 && this.#clear(o) > 0.001) return true;
    return false;
  }
  /** How transparent the mix is whose shares begin at `o`. */
  #clear(o: number) {
    const paste = this.parts[o + IMPASTO_PART];
    return paste ? this.parts[o + MEDIUM_PART] * pasteScale(paste) + pasteClear(paste) : this.parts[o + MEDIUM_PART];
  }

  /** Average colour held, or null when there is next to nothing. */
  averageColour(): Rgb | null {
    let s = 0;
    const a: Rgb = [0, 0, 0];
    for (let i = 0; i < this.load.length; i++) {
      s += this.load[i];
      for (let k = 0; k < 3; k++) a[k] += this.colour[i * 3 + k] * this.load[i];
    }
    return s > 0.02 * this.load.length ? (a.map(v => v / s) as Rgb) : null;
  }

  /** What the paint held is mixed from, as shares. */
  averageParts(): Mixes {
    const a = new Float32Array(COUNT),
      total = this.load.reduce((s, v) => s + v, 0) || 1;
    for (let i = 0; i < this.load.length; i++) for (let k = 0; k < COUNT; k++) a[k] += (this.parts[i * COUNT + k] * this.load[i]) / total;
    return {parts: a, slots: this.slots};
  }

  snapshot(): BrushPaint {
    return {colour: this.colour.slice(), parts: this.parts.slice(), slots: this.slots, load: this.load.slice(), thin: this.thin};
  }
  restore(s: BrushPaint) {
    this.version++;
    this.colour.set(s.colour);
    const {parts, slots} = readMixes(s.parts, this.load.length, s.slots);
    this.parts.set(parts);
    this.slots = slots;
    this.load.set(s.load);
    this.thin = s.thin;
    this.dragging.fill(0);
  }

  /** A tap without movement: every bristle that lands makes a short mark, which gets thinner to its end.
      @param angle null lets the tool decide: a sponge or rag is turned before every tap, other tools stay level */
  dab(surface: Surface, x: number, y: number, angle: number | null, press: number, part: ToolPart) {
    const T = this.tool;
    if (part === 'handle') {
      for (let k = 0; k < TAP_CONTACTS; k++) this.touch(surface, x, y, 0, press, part);
      return;
    }
    if (T.shape === 'sponge' || T.shape === 'cloth') {
      this.#dabSponge(surface, x, y, angle ?? random() * 2 * Math.PI, press, part);
      return;
    }
    angle ??= 0;
    if (T.shape === 'stick') {
      for (let k = 0; k < TAP_CONTACTS; k++) this.#rub(surface, x, y, angle, press, part, 1);
      return;
    }
    if (T.sway) {
      // soft bristles leave no marks of their own: pressed down in one place, they paint and blend as in a stroke
      for (let k = 0; k < TAP_CONTACTS; k++) this.touch(surface, x, y, angle, press, part);
      return;
    }
    for (let i = 0; i < T.bristles; i++) {
      this.#hit[i] = random() < T.dabHits * (0.55 + press * 0.7) ? 1 : 0;
      this.#splayX[i] = (random() - 0.5) * 5;
      this.#splayY[i] = (random() - 0.5) * 5;
      this.#tapLength[i] = TAP_SHORTEST + (TAP_LONGEST - TAP_SHORTEST) * random();
    }
    const contacts = T.shape === 'knife' ? 1 : TAP_CONTACTS,
      vx = -Math.sin(angle),
      vy = Math.cos(angle);
    for (let k = 0; k < contacts; k++) {
      const along = (k - 2) * TAP_STEP,
        tap = k / TAP_CONTACTS;
      this.touch(surface, x + vx * along, y + vy * along, angle, press * (1 - tap * 0.5), part, {tap});
    }
  }

  /** One press of the sponge or the rag, a little harder on one side, so that no two marks are the same. */
  #dabSponge(surface: Surface, x: number, y: number, angle: number, press: number, part: ToolPart) {
    const {width, depth, bristles} = this.tool,
      tiltX = ((random() - 0.5) * 2 * SPONGE_TILT) / (width / 2),
      tiltY = ((random() - 0.5) * 2 * SPONGE_TILT) / (depth / 2);
    for (let i = 0; i < bristles; i++) {
      this.#hit[i] = this.reach[i] <= press + SLACK + tiltX * this.u[i] + tiltY * this.v[i] ? 1 : 0;
      this.#splayX[i] = (random() - 0.5) * 2;
      this.#splayY[i] = (random() - 0.5) * 2;
      this.#tapLength[i] = 0.6 + 0.8 * random(); // here the size of the mark
    }
    this.touch(surface, x, y, angle, press, part, {tap: 0});
  }

  /** Does this bristle reach the surface? */
  touches(i: number, press: number, part: ToolPart) {
    const from = this.tool.shape === 'stick' ? STICK_END : CORNER_FROM;
    return this.reach[i] <= press + SLACK && (part !== 'corner' || this.u[i] >= (this.tool.width / 2) * from);
  }

  /** One contact of a stick of charcoal, with its side or its tip. It leaves dust on the threads of the cloth, more of it
      and deeper with more pressure, up to a thin film. It takes nothing from the surface. */
  #rub(surface: Surface, x: number, y: number, angle: number, press: number, part: ToolPart, share: number) {
    const {width, depth, spacing} = this.tool,
      {columns: w, rows: h, colour: A, thick: H, medium: M, tooth, breaks, density} = surface,
      cos = Math.cos(angle),
      sin = Math.sin(angle),
      thin = (depth / 2) * (part === 'corner' ? 0.55 + 0.45 * press : 1), // half the width of a line
      long = part === 'corner' ? 0 : width / 2 - thin, // from the middle to where the round end begins
      reach = long + thin + SOFT_RIM,
      rate = share * STICK_RATE * (0.12 + 0.88 * press * press),
      into = 0.32 + 0.5 * press, // cloth higher than this stays bare
      centre = (density - 1) / 2,
      px = x * density + centre,
      py = y * density + centre,
      far = reach * density;
    for (let Y = Math.max(0, Math.ceil(py - far)); Y <= Math.min(h - 1, Math.floor(py + far)); Y++)
      for (let X = Math.max(0, Math.ceil(px - far)); X <= Math.min(w - 1, Math.floor(px + far)); X++) {
        const dx = (X - px) / density,
          dy = (Y - py) / density,
          u = Math.max(0, Math.abs(cos * dx + sin * dy) - long),
          v = cos * dy - sin * dx,
          inside = thin + SOFT_RIM - Math.sqrt(u * u + v * v);
        if (inside <= 0) continue;
        const p = Y * w + X,
          thick = H[p],
          grain = (into + (breaks[p] - 0.5) * STICK_PATCHES - tooth[p]) / STICK_GRAIN + 0.5;
        if (thick >= CHARCOAL.most || grain <= 0) continue;
        const more = (CHARCOAL.most - thick) * rate * Math.min(1, inside) * Math.min(1, grain),
          covered = more / (more + thick);
        for (let k = 0, j = p * 3; k < 3; k++, j++) A[j] += (CHAR[k] - A[j]) * covered;
        if (M) M[p] -= M[p] * covered;
        H[p] = thick + more;
      }
    surface.mark(x - reach - spacing, y - reach - spacing, x + reach + spacing, y + reach + spacing);
  }

  /** One contact with the surface. */
  touch(surface: Surface, x: number, y: number, angle: number, press: number, part: ToolPart, {tap, share = 1, move}: ContactOptions = {}) {
    if (this.tool.shape === 'stick') {
      this.#rub(surface, x, y, angle, press, part, share);
      return;
    }
    const T = this.tool;
    if (part === 'handle') {
      scratch(surface, x, y, handleWidth(T) / 2, press, move);
      return;
    }
    this.version++;
    if (surface.parts && surface.slots !== this.slots) {
      // both have to use the same list
      surface.admit(present(this));
      this.#useSlots(surface.slots);
    }
    const knife = T.shape === 'knife',
      cloth = T.shape === 'cloth',
      sponge = T.shape === 'sponge' || cloth, // both press many points at once
      holds = T.deposit > 0,
      cos = Math.cos(angle),
      sin = Math.sin(angle),
      half = T.width / 2,
      inTap = tap != null,
      tapShare = knife || sponge ? 1 : 4 / TAP_CONTACTS; // the rates for a tap below are for one of four contacts
    const {columns: w, rows: h, colour: A, thick: H, tooth, breaks, density} = surface,
      pixel = 1 / (density * density), // of a px that one pixel of the surface covers
      centre = (density - 1) / 2;
    const {thin, colour: B, parts: BP} = this,
      usual = this.#capacity / pixel, // paint that a load of 1 holds, over the pixels of this surface
      D = this.#dragColour,
      DP = this.#dragParts,
      SP = surface.parts,
      M = SP ? null : (surface.medium ?? (this.#glazes ? surface.addMedium() : null)),
      DM = this.#dragMedium;
    let thinnerLifted = 0,
      allLifted = 0,
      allHeld = 0,
      wiped = 0,
      left = Infinity, // the bristles that touched, px
      top = Infinity,
      right = -Infinity,
      bottom = -Infinity;
    const tapDeposit = sponge ? SPONGE_DEPOSIT * (0.7 + 0.3 * press) : (knife ? 0.62 : TAP_DEPOSIT / TAP_CONTACTS) * press,
      blend = knife ? 0.12 : inTap ? 0.16 : 0.85 - thin * 0.45;

    for (let i = 0; i < T.bristles; i++) {
      if (this.reach[i] > press + SLACK && !(sponge && inTap)) continue;
      let u = this.u[i],
        v = this.v[i];
      if (part === 'corner') {
        if (u < half * CORNER_FROM) continue;
        u -= half * 0.65;
      } else if (part === 'edge') v *= EDGE_DEPTH;
      let rim = T.radius + SOFT_RIM;
      if (inTap) {
        if (!this.#hit[i]) continue;
        const along = tap / this.#tapLength[i];
        if (along > 1) continue;
        if (cloth) rim *= CLOTH_PATCH * this.#tapLength[i];
        else if (sponge) rim *= this.#tapLength[i];
        else if (!knife) rim *= 1.15 - 0.75 * along;
      }
      if (T.sway) {
        u += (random() - 0.5) * 2 * T.sway;
        v += (random() - 0.5) * 2 * T.sway;
      }
      const atX = x + cos * u - sin * v + (inTap ? this.#splayX[i] : move ? move[0] * this.late[i] : 0),
        atY = y + sin * u + cos * v + (inTap ? this.#splayY[i] : move ? move[1] * this.late[i] : 0),
        px = atX * density + centre,
        py = atY * density + centre,
        far = rim * density,
        near = far * far,
        toStrength = STRENGTH_SIZE / near,
        firstRow = Math.max(0, Math.ceil(py - far)),
        lastRow = Math.min(h - 1, Math.floor(py + far));
      if (firstRow > lastRow || px + far < 0 || px - far > w - 1) continue;
      left = Math.min(left, atX - rim);
      top = Math.min(top, atY - rim);
      right = Math.max(right, atX + rim);
      bottom = Math.max(bottom, atY + rim);

      const load = this.load[i],
        b = i * 3,
        dragging = this.dragging[i],
        bp = i * COUNT,
        paste = SP ? 0 : BP[bp + IMPASTO_PART], // on the palette it only mixes
        body = Math.min(1, paste / FULL_BODY),
        room = usual * (1 + BODY_MORE * body),
        stays = 1 - BODY_STAYS * body * Math.min(1, load * 4), // an empty brush drags as always
        under = blend * (1 - BODY_COVERS * body),
        most = MAX_THICK + (BODY_THICK - MAX_THICK) * body;
      const deposit =
        (inTap ? tapDeposit * this.uneven[i] : share * this.#depositRate * (0.5 + press * 0.9)) *
        (1 + BODY_MORE * body) *
        (1 + (this.furrow[i] - 1) * body);
      // never more than all of it: a knife on the palette would otherwise leave less than no paint, and wrong colours
      const pickup = Math.min(
        1,
        (inTap ? (sponge ? T.pickup : 0.02 * tapShare) : share * this.#pickupRate) *
          (cloth && part === 'corner' ? CLOTH_CORNER : 1) *
          (surface.grab || 1) *
          (1 - Math.min(1, load * (knife ? 1.4 : 0.95))) *
          (0.4 + press),
      );
      const smear =
        (inTap ? T.smear * 0.13 * tapShare : share * this.#smearRate * (0.55 + press * 0.7)) * (1 - 0.6 * Math.min(1, load)) * stays;
      let laid = 0,
        lifted = 0,
        lift0 = 0,
        lift1 = 0,
        lift2 = 0; // paint given to and taken from the canvas
      let met0 = 0,
        met1 = 0,
        met2 = 0,
        metThick = 0,
        metArea = 0, // wet paint under this bristle, and the area it covers there
        metMedium = 0,
        liftedMedium = 0;
      const dragThick = this.#dragThick[i];
      const rubs = !knife && dragging && load < 0.03 && dragThick <= CHARCOAL.most; // a clean brush spreads a thin film over bare cloth: it smudges charcoal
      if (SP) liftedParts.fill(0);
      if (SP) metParts.fill(0);

      const load0 = load > 0.004 ? deposit * load : 0,
        gaps = load > 0.03 ? (0.2 + press * 0.8 - this.#edge[i] * 0.45) / 0.55 : Infinity, // where a knife leaves gaps
        dry = press * 0.8 + thin * 0.5 + (cloth ? CLOTH_SOFT : sponge ? SPONGE_SOFT : 0), // cloth higher than this stays bare while it is dry
        firm = knife ? 0 : 1.1 * (1 - thin) * (1 - BODY_GRIPS * body),
        scale = paste ? pasteScale(paste) : 1, // the colour without the medium
        clearLaid = M ? this.#clear(bp) : 0,
        [b0, b1, b2] = [B[b] * scale, B[b + 1] * scale, B[b + 2] * scale],
        [d0, d1, d2] = [D[b], D[b + 1], D[b + 2]];

      for (let Y = firstRow; Y <= lastRow; Y++) {
        const ey = Y - py,
          across = Math.sqrt(near - ey * ey),
          last = (Y * w + Math.min(w - 1, Math.floor(px + across))) | 0;
        const first = Math.max(0, Math.ceil(px - across)) | 0;
        let ex = first - px;
        for (let p = (Y * w + first) | 0, j = p * 3; p <= last; p++, j += 3, ex++) {
          let g = STRENGTH[((ex * ex + ey * ey) * toStrength) | 0];
          const thick = H[p];
          if (knife) {
            if (breaks[p] > gaps) continue;
          } else if (thick < 0.07 && tooth[p] > dry) g *= rubs ? RUBBED_IN : 0.08;

          let a0 = A[j],
            a1 = A[j + 1],
            a2 = A[j + 2],
            now = thick,
            smeared = 0,
            covered = 0; // shares of this pixel's colour replaced by dragged and by laid paint

          // drag wet paint along
          const drags = thick > 0.004 || rubs;
          if (drags) {
            const met = g * thick;
            met0 += a0 * met;
            met1 += a1 * met;
            met2 += a2 * met;
            metThick += met;
            metArea += g;
            if (dragging) {
              // this share of the pixel's paint goes to the bristle, and the same share of dragged paint takes its place
              const f = smear * g,
                given = dragThick * f;
              now = thick * (1 - f) + given;
              smeared = now > 0 ? given / now : 0;
              a0 += (d0 - a0) * smeared;
              a1 += (d1 - a1) * smeared;
              a2 += (d2 - a2) * smeared;
            }
          }

          // lift
          const q = pickup * g * now;
          lift0 += a0 * q;
          lift1 += a1 * q;
          lift2 += a2 * q;
          lifted += q;
          now -= q;

          // lay down: firm paint grips thick wet paint badly, thinned paint sticks
          if (load0) {
            const more = (load0 * g) / (1 + firm * now);
            covered = more / (more + now * under + 1e-6);
            if (knife && g < KNIFE_RIM) covered *= g / KNIFE_RIM;
            a0 += (b0 - a0) * covered;
            a1 += (b1 - a1) * covered;
            a2 += (b2 - a2) * covered;
            now = now > most ? now : Math.min(most, now + more);
            laid += more;
          }
          if (M) {
            let clear = M[p];
            if (thick > 0.004) metMedium += clear * g * thick;
            if (smeared) clear += (DM[i] - clear) * smeared;
            liftedMedium += clear * q;
            M[p] = covered ? clear + (clearLaid - clear) * covered : clear;
          }
          A[j] = a0;
          A[j + 1] = a1;
          A[j + 2] = a2;
          H[p] = now;

          // the same steps for what the paint is mixed from
          if (SP && (drags || covered))
            for (let c = 0, o = p * COUNT; c < COUNT; c++, o++) {
              let part = SP[o];
              metParts[c] += part * g * thick;
              if (smeared) part += (DP[bp + c] - part) * smeared;
              liftedParts[c] += part * q;
              SP[o] = covered ? part + (BP[bp + c] - part) * covered : part;
            }
        }
      }

      if (metThick > 0) {
        // A bristle gains exactly what the canvas gave, so dragging moves paint but does not make or lose any.
        const mean = metThick / metArea,
          share = Math.min(1, smear * metArea * pixel * this.#dragRate),
          thicker = dragging ? dragThick + (mean - dragThick) * share : mean,
          gained = dragging ? (mean * share) / thicker : 1;
        if (SP) {
          for (let c = 0; c < COUNT; c++) DP[bp + c] += (metParts[c] / metThick - DP[bp + c]) * gained;
        }
        if (M) DM[i] += (metMedium / metThick - DM[i]) * gained;
        else if (!SP) DM[i] *= 1 - gained;
        met0 /= metThick;
        met1 /= metThick;
        met2 /= metThick;
        this.#dragThick[i] = thicker;
        if (!dragging) {
          D[b] = met0;
          D[b + 1] = met1;
          D[b + 2] = met2;
          this.dragging[i] = 1;
        } else {
          D[b] += (met0 - D[b]) * gained;
          D[b + 1] += (met1 - D[b + 1]) * gained;
          D[b + 2] += (met2 - D[b + 2]) * gained;
        }
      }
      wiped += lifted;
      if (!holds) continue; // the paint is in the cloth, and stays there
      if (lifted > 0) {
        const own = load * room,
          sum = own + lifted;
        B[b] = (B[b] * own + lift0) / sum;
        B[b + 1] = (B[b + 1] * own + lift1) / sum;
        B[b + 2] = (B[b + 2] * own + lift2) / sum;
        if (!SP) {
          liftedParts.fill(0);
          liftedParts[CANVAS_PART] = lifted - liftedMedium;
          liftedParts[MEDIUM_PART] = liftedMedium;
        }
        for (let c = 0; c < COUNT; c++) BP[bp + c] = (BP[bp + c] * own + liftedParts[c]) / sum;
        thinnerLifted += liftedParts[LIQUID_PART] + liftedParts[MEDIUM_PART];
        allLifted += lifted;
      }
      allHeld += load * room;
      this.load[i] = Math.max(0, load + (lifted - laid) / room);
    }
    // liquid white and clear medium picked up on the palette thin the paint; on the canvas `thin` stays as it was loaded
    if (SP && allLifted) this.thin = (thin * allHeld + THINS * thinnerLifted) / (allHeld + allLifted);
    if (!holds && !wiped) return; // nothing was wet, so nothing changed
    const spare = SP ? SPARE : 1;
    if (left < right) surface.mark(left - spare, top - spare, right + spare, bottom + spare);
  }
}
