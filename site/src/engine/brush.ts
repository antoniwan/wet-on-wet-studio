import type {ToolPart} from '../data/hold.ts';
import type {Kit} from '../data/lessons/common.ts';
import type {Mix} from '../data/paints.ts';
import {TOOLS, type Tool, type ToolId} from '../data/tools.ts';
import {CANVAS_PART, LIQUID_PART, mix, PARTS, shares, type Rgb} from './colour.ts';
import {noise, random} from './random.ts';
import type {Surface} from './surface.ts';

const COUNT = PARTS.length;
const MAX_LOAD = 1.2,
  MAX_THICK = 2.2,
  CLEAN = 0.015, // average load below which a brush counts as clean
  SLACK = 0.08, // a bristle touches at this much less pressure than its reach
  CORNER_FROM = 0.3, // share of half the width where the corner of a tool begins
  LIQUID_THINS = 0.9; // how thin liquid white makes paint, by its share of the mix

/** On its edge, a tool touches with this share of its depth. */
export const EDGE_DEPTH = 0.18;

export const isKnife = (id: ToolId) => TOOLS[id].shape === 'knife';

const liftedParts = new Float32Array(COUNT), // working space for one bristle, reused to avoid allocation
  metParts = new Float32Array(COUNT);

/** The paint in every bristle at one moment. */
export interface BrushPaint {
  colour: Float32Array;
  parts: Float32Array;
  load: Float32Array;
  thin: number;
}
/** Some paint: its colour and what it is mixed from. */
export interface PaintSample {
  colour: Rgb;
  parts: Float32Array;
}

/* A brush or knife. Every bristle holds its own colour and load. On contact it drags wet paint along, lifts some,
   then lays some down. */
export class Brush {
  readonly id: ToolId;
  readonly tool: Tool;
  readonly u: Float32Array; // bristle position across the brush, px
  readonly v: Float32Array; // and along its depth
  readonly reach: Float32Array; // pressure needed before this bristle touches
  readonly uneven: Float32Array; // how much paint this bristle takes
  readonly colour: Float32Array; // paint held
  readonly parts: Float32Array; // what that paint is mixed from, as shares
  readonly load: Float32Array;
  readonly dragging: Uint8Array; // which bristles are dragging canvas paint
  thin = 0; // 0 firm paint, about 1 inky

  #dragColour: Float32Array; // canvas paint being dragged
  #dragParts: Float32Array; // only on a surface that records its mixes
  #dragThick: Float32Array;
  #hit: Uint8Array; // which bristles land in this tap, and how far they splay
  #splayX: Float32Array;
  #splayY: Float32Array;
  #edge: Float32Array; // where a knife's edge lets go of paint
  #mark: [dx: number, dy: number, strength: number][] = []; // one bristle's mark
  #depositRate: number;
  #pickupRate: number;
  #smearRate: number;
  #carryRate: number;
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
    this.colour = new Float32Array(n * 3);
    this.parts = new Float32Array(n * COUNT);
    this.load = new Float32Array(n);
    this.dragging = new Uint8Array(n);
    this.#dragColour = new Float32Array(n * 3);
    this.#dragParts = new Float32Array(n * COUNT);
    this.#dragThick = new Float32Array(n);
    this.#hit = new Uint8Array(n);
    this.#splayX = new Float32Array(n);
    this.#splayY = new Float32Array(n);
    this.#placeBristles();
    this.#edge = noise(n, 1, 6);
    for (let i = 0; i < n; i++) this.#edge[i] = Math.min(1, Math.max(0, this.#edge[i] * 1.3 - 0.15));

    let area = 0;
    const R = Math.ceil(T.radius);
    for (let y = -R; y <= R; y++)
      for (let x = -R; x <= R; x++) {
        const q = 1 - Math.hypot(x, y) / (T.radius + 0.6);
        if (q > 0) {
          const g = Math.min(1, q * 1.7);
          this.#mark.push([x, y, g]);
          area += g;
        }
      }
    // TOOLS speaks of one pass over a spot; a pass is this many contacts
    const contacts = (n * area) / (T.width * T.spacing);
    this.#depositRate = T.deposit / contacts;
    this.#pickupRate = 1 - (1 - T.pickup) ** (1 / contacts);
    this.#smearRate = 1 - (1 - T.smear) ** (1 / contacts);
    this.#capacity = (T.deposit * T.width * T.run) / n;
    this.#carryRate = 1 - Math.exp(-T.spacing / T.carry);
  }

  #placeBristles() {
    const T = this.tool,
      n = T.bristles;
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
      if (T.shape === 'fan') u = Math.max(-1, Math.min(1, Math.round(u * 13) / 13 + (random() - 0.5) * 0.07)); // clumps
      this.u[i] = (u * T.width) / 2;
      this.v[i] = (v * T.depth) / 2 + (T.shape === 'fan' ? 13 * u * u - 6 : 0);
      this.reach[i] = T.shape === 'knife' ? 0 : random() * 0.62 * (T.shape === 'fan' ? 0.7 : 1);
      this.uneven[i] = 0.45 + 1.1 * random();
    }
  }

  wash() {
    this.load.fill(0);
    this.dragging.fill(0);
    this.thin = 0;
  }

  /** Fills a clean brush with a mix, {paintKey: parts}. */
  fill(parts: Mix, amount = 1, thin = 0) {
    const c = mix(parts),
      held = shares(parts);
    this.dragging.fill(0);
    this.thin = thin;
    for (let i = 0; i < this.load.length; i++) {
      this.load[i] = Math.min(MAX_LOAD, amount * this.uneven[i]);
      this.colour.set(c, i * 3);
      this.parts.set(held, i * COUNT);
    }
  }

  /** Mixes some paint, {colour, parts}, into what is already there. Liquid white thins the paint. */
  add({colour: c, parts}: PaintSample, amount: number) {
    const total = this.level();
    this.thin = (this.thin * total + parts[LIQUID_PART] * Math.max(LIQUID_THINS, this.thin) * amount) / (total + amount);
    for (let i = 0; i < this.load.length; i++) {
      const held = this.load[i],
        more = amount * this.uneven[i],
        sum = held + more;
      for (let k = 0; k < 3; k++) this.colour[i * 3 + k] = (this.colour[i * 3 + k] * held + c[k] * more) / sum;
      for (let k = 0; k < COUNT; k++) this.parts[i * COUNT + k] = (this.parts[i * COUNT + k] * held + parts[k] * more) / sum;
      this.load[i] = Math.min(MAX_LOAD, sum);
    }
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

  /** What the paint held is mixed from, as shares in the order of PARTS. */
  averageParts() {
    const a = new Float32Array(COUNT),
      total = this.load.reduce((s, v) => s + v, 0) || 1;
    for (let i = 0; i < this.load.length; i++) for (let k = 0; k < COUNT; k++) a[k] += (this.parts[i * COUNT + k] * this.load[i]) / total;
    return a;
  }

  snapshot(): BrushPaint {
    return {colour: this.colour.slice(), parts: this.parts.slice(), load: this.load.slice(), thin: this.thin};
  }
  restore(s: BrushPaint) {
    this.colour.set(s.colour);
    this.parts.set(s.parts);
    this.load.set(s.load);
    this.thin = s.thin;
    this.dragging.fill(0);
  }

  /** A tap without movement: a few short bristle flicks. */
  dab(surface: Surface, x: number, y: number, angle: number, press: number, part: ToolPart) {
    const T = this.tool;
    for (let i = 0; i < T.bristles; i++) {
      this.#hit[i] = random() < T.dabHits * (0.55 + press * 0.7) ? 1 : 0;
      this.#splayX[i] = (random() - 0.5) * 5;
      this.#splayY[i] = (random() - 0.5) * 5;
    }
    const flicks = T.shape === 'knife' ? 1 : 4,
      length = 2.2,
      vx = -Math.sin(angle),
      vy = Math.cos(angle);
    for (let k = 0; k < flicks; k++)
      this.touch(surface, x + vx * (k - 1) * length, y + vy * (k - 1) * length, angle, press * (1 - k * 0.13), part, flicks);
  }

  /** Does this bristle reach the surface? */
  touches(i: number, press: number, part: ToolPart) {
    return this.reach[i] <= press + SLACK && (part !== 'corner' || this.u[i] >= (this.tool.width / 2) * CORNER_FROM);
  }

  /** One contact with the surface.
      @param flicks 0 in a stroke; in a tap, how many contacts share the paint */
  touch(surface: Surface, x: number, y: number, angle: number, press: number, part: ToolPart, flicks = 0) {
    const T = this.tool,
      knife = T.shape === 'knife',
      cos = Math.cos(angle),
      sin = Math.sin(angle),
      half = T.width / 2;
    const {width: w, height: h, colour: A, thick: H, tooth, breaks} = surface,
      mark = this.#mark,
      marks = mark.length;
    const {thin, colour: B, parts: BP} = this,
      capacity = this.#capacity,
      D = this.#dragColour,
      DP = this.#dragParts,
      SP = surface.parts;
    let liquidLifted = 0,
      allLifted = 0,
      allHeld = 0;
    const dabDeposit = (0.62 * press) / (flicks || 1),
      blend = knife ? 0.12 : flicks ? 0.16 : 0.85 - thin * 0.45;

    for (let i = 0; i < T.bristles; i++) {
      if (this.reach[i] > press + SLACK) continue;
      let u = this.u[i],
        v = this.v[i];
      if (part === 'corner') {
        if (u < half * CORNER_FROM) continue;
        u -= half * 0.65;
      } else if (part === 'edge') v *= EDGE_DEPTH;
      if (flicks && !this.#hit[i]) continue;
      const cx = Math.round(x + cos * u - sin * v + (flicks ? this.#splayX[i] : 0)),
        cy = Math.round(y + sin * u + cos * v + (flicks ? this.#splayY[i] : 0));
      if (cx < -4 || cy < -4 || cx > w + 4 || cy > h + 4) continue;

      const load = this.load[i],
        b = i * 3,
        dragging = this.dragging[i];
      const deposit = flicks ? dabDeposit * this.uneven[i] : this.#depositRate * (0.5 + press * 0.9);
      // never more than all of it: a knife on the palette would otherwise leave less than no paint, and wrong colours
      const pickup = Math.min(
        1,
        (flicks ? 0.02 : this.#pickupRate) * (surface.grab || 1) * (1 - Math.min(1, load * (knife ? 1.4 : 0.95))) * (0.4 + press),
      );
      const smear = (flicks ? T.smear * 0.13 : this.#smearRate * (0.55 + press * 0.7)) * (1 - 0.6 * Math.min(1, load));
      let laid = 0,
        lifted = 0,
        lift0 = 0,
        lift1 = 0,
        lift2 = 0; // paint given to and taken from the canvas
      let met0 = 0,
        met1 = 0,
        met2 = 0,
        metThick = 0,
        metArea = 0; // wet paint under this bristle
      const bp = i * COUNT;
      if (SP) liftedParts.fill(0);
      if (SP) metParts.fill(0);

      for (let k = 0; k < marks; k++) {
        const m = mark[k],
          X = cx + m[0],
          Y = cy + m[1];
        if (X < 0 || Y < 0 || X >= w || Y >= h) continue;
        const p = Y * w + X,
          j = p * 3,
          thick = H[p];
        let g = m[2];
        if (knife) {
          if (load > 0.03 && breaks[p] * 0.55 + this.#edge[i] * 0.45 > 0.2 + press * 0.8) continue;
        } else if (thick < 0.07 && tooth[p] > press * 0.8 + thin * 0.5) g *= 0.08;

        let smeared = 0,
          covered = 0; // shares of this pixel's colour replaced by dragged and by laid paint

        // drag wet paint along
        if (thick > 0.004) {
          met0 += A[j] * g * thick;
          met1 += A[j + 1] * g * thick;
          met2 += A[j + 2] * g * thick;
          metThick += g * thick;
          if (dragging) {
            const f = (smeared = smear * g);
            A[j] += (D[b] - A[j]) * f;
            A[j + 1] += (D[b + 1] - A[j + 1]) * f;
            A[j + 2] += (D[b + 2] - A[j + 2]) * f;
            if (!flicks) H[p] += (this.#dragThick[i] - thick) * f * 0.6;
          }
        }
        metArea += g;

        // lift
        const q = pickup * g * H[p];
        if (q > 0) {
          lift0 += A[j] * q;
          lift1 += A[j + 1] * q;
          lift2 += A[j + 2] * q;
          lifted += q;
          H[p] -= q;
        }

        // lay down: firm paint grips thick wet paint badly, thinned paint sticks
        if (load > 0.004) {
          const under = H[p],
            d = deposit * load * g * (knife ? 1 : 1 / (1 + 1.1 * under * (1 - thin))),
            f = (covered = d / (d + under * blend + 1e-6));
          A[j] += (B[b] - A[j]) * f;
          A[j + 1] += (B[b + 1] - A[j + 1]) * f;
          A[j + 2] += (B[b + 2] - A[j + 2]) * f;
          H[p] = Math.min(MAX_THICK + (under > MAX_THICK ? under - MAX_THICK : 0), under + d);
          laid += d;
        }

        // the same steps for what the paint is mixed from
        if (SP && (thick > 0.004 || covered))
          for (let c = 0, o = p * COUNT; c < COUNT; c++, o++) {
            let share = SP[o];
            metParts[c] += share * g * thick;
            if (smeared) share += (DP[bp + c] - share) * smeared;
            liftedParts[c] += share * q;
            SP[o] = covered ? share + (BP[bp + c] - share) * covered : share;
          }
      }

      if (metThick > 0) {
        if (SP) {
          const f = !dragging ? 1 : flicks ? 0.2 : this.#carryRate;
          for (let c = 0; c < COUNT; c++) DP[bp + c] += (metParts[c] / metThick - DP[bp + c]) * f;
        }
        met0 /= metThick;
        met1 /= metThick;
        met2 /= metThick;
        const mean = metThick / (metArea || 1);
        if (!dragging) {
          D[b] = met0;
          D[b + 1] = met1;
          D[b + 2] = met2;
          this.#dragThick[i] = mean;
          this.dragging[i] = 1;
        } else {
          const f = flicks ? 0.2 : this.#carryRate;
          D[b] += (met0 - D[b]) * f;
          D[b + 1] += (met1 - D[b + 1]) * f;
          D[b + 2] += (met2 - D[b + 2]) * f;
          this.#dragThick[i] += (mean - this.#dragThick[i]) * f;
        }
      }
      if (lifted > 0) {
        const own = load * capacity,
          sum = own + lifted;
        B[b] = (B[b] * own + lift0) / sum;
        B[b + 1] = (B[b + 1] * own + lift1) / sum;
        B[b + 2] = (B[b + 2] * own + lift2) / sum;
        if (!SP) {
          liftedParts.fill(0);
          liftedParts[CANVAS_PART] = lifted;
        }
        for (let c = 0; c < COUNT; c++) BP[bp + c] = (BP[bp + c] * own + liftedParts[c]) / sum;
        liquidLifted += liftedParts[LIQUID_PART];
        allLifted += lifted;
      }
      allHeld += load * capacity;
      this.load[i] = Math.max(0, load + (lifted - laid) / capacity);
    }
    // liquid white picked up on the palette thins the paint; on the canvas `thin` stays as it was loaded
    if (SP && allLifted) this.thin = (thin * allHeld + LIQUID_THINS * liquidLifted) / (allHeld + allLifted);
    const reach = T.width / 2 + T.depth / 2 + 14;
    surface.mark(x - reach, y - reach, x + reach, y + reach);
  }
}
