import {Surface} from '../engine/index.js';
import {Observable} from '../observable.js';

export const WIDTH = 1200,
  HEIGHT = 900;
const WHITE = '#f4f2ec',
  BLACK = '#141317';
const UNDO_BYTES = 220e6,
  UNDO_MIN = 3; // drop old steps past this much memory, but always keep a few

/** Ways to begin a canvas. */
export const STARTS = {
  white: {ground: WHITE, coat: {liquid: 1}, thickness: 0.2, says: 'Liquid white applied'},
  black: {ground: BLACK, coat: {black: 1}, thickness: 0.06, says: 'Black canvas, liquid clear applied'},
  clear: {ground: WHITE, coat: {liquid: 1}, thickness: 0.06, says: 'White canvas, liquid clear applied'},
  dry: {ground: WHITE, coat: null, says: 'Dry canvas'},
};

/* The canvas and its undo history. `surface` is live; `settled` is a copy as of the last finished stroke, so that each
   undo step needs only the rectangle its stroke touched. */
export class Painting extends Observable {
  #undo = [];
  #redo = [];

  constructor(element) {
    super();
    this.surface = new Surface(element, WIDTH, HEIGHT, WHITE, 0.05);
    this.ground = WHITE;
    this.settled = {colour: new Float32Array(this.surface.colour), thick: new Float32Array(this.surface.thick), ground: WHITE};
    this.touched = false; // has anything been painted since it began?
  }

  get canUndo() {
    return this.#undo.length > 0;
  }
  get canRedo() {
    return this.#redo.length > 0;
  }

  /** Lays a fresh start on the live surface without settling it. Demos use this inside their one undo step. */
  lay(kind) {
    const {ground, coat, thickness} = STARTS[kind],
      S = this.surface;
    this.#setGround(ground);
    S.clear();
    if (coat) S.coat(coat, thickness);
    S.span = [0, 0, WIDTH, HEIGHT];
  }

  /** Begins a new painting with an empty history. */
  start(kind) {
    this.lay(kind);
    this.#settleAll(false);
  }

  /** Replaces everything with saved pixels, also with an empty history. */
  load({colour, thick, ground, touched}) {
    this.#setGround(ground);
    this.surface.colour.set(colour);
    this.surface.thick.set(thick);
    this.#settleAll(touched);
  }

  /** Makes what was painted since last time one undo step.
      @param held the brush before and after the stroke (Hand.finish), so that undo can give its paint back */
  commit(held = null) {
    const S = this.surface,
      box = S.span;
    S.span = null;
    if (!box && this.settled.ground === this.ground) return;
    const [x0, y0, x1, y1] = box || [0, 0, 1, 1],
      w = x1 - x0,
      h = y1 - y0;
    const step = {x0, y0, w, h, colour: new Float32Array(w * h * 3), thick: new Float32Array(w * h), ground: this.settled.ground, held};
    this.#eachRow(step, (from, to, at) => {
      step.colour.set(this.settled.colour.subarray(from * 3, to * 3), at * 3);
      step.thick.set(this.settled.thick.subarray(from, to), at);
      this.#settleRow(from, to);
    });
    this.settled.ground = this.ground;
    this.#undo.push(step);
    this.#redo.length = 0;
    let bytes = this.#undo.reduce((sum, s) => sum + s.w * s.h * 16, 0);
    while (this.#undo.length > UNDO_MIN && bytes > UNDO_BYTES) {
      const s = this.#undo.shift();
      bytes -= s.w * s.h * 16;
    }
    this.touched = true;
    this.notify();
  }

  /** Takes back paint that has not been committed. */
  cancel() {
    const S = this.surface;
    if (!S.span) return;
    const [x0, y0, x1, y1] = S.span;
    this.#eachRow({x0, y0, w: x1 - x0, h: y1 - y0}, (from, to) => {
      S.colour.set(this.settled.colour.subarray(from * 3, to * 3), from * 3);
      S.thick.set(this.settled.thick.subarray(from, to), from);
    });
    S.mark(x0, y0, x1, y1);
    S.span = null;
  }

  /** Both give the brush that was stored with the step, or null. */
  undo() {
    return this.#swap(this.#undo, this.#redo);
  }
  redo() {
    return this.#swap(this.#redo, this.#undo);
  }

  #swap(from, to) {
    const step = from.pop();
    if (!step) return null;
    const S = this.surface,
      {x0, y0, w, h} = step;
    this.#eachRow(step, (start, end, at) => {
      const colour = this.settled.colour.slice(start * 3, end * 3),
        thick = this.settled.thick.slice(start, end);
      S.colour.set(step.colour.subarray(at * 3, (at + w) * 3), start * 3);
      S.thick.set(step.thick.subarray(at, at + w), start);
      this.#settleRow(start, end);
      step.colour.set(colour, at * 3);
      step.thick.set(thick, at);
    });
    const ground = this.ground;
    if (step.ground !== ground) this.#setGround(step.ground);
    this.settled.ground = step.ground;
    step.ground = ground;
    S.mark(x0, y0, x0 + w, y0 + h);
    S.span = null;
    to.push(step);
    this.notify();
    return step.held;
  }

  #setGround(hex) {
    this.ground = hex;
    this.surface.setGround(hex);
  }
  #eachRow({x0, y0, w, h}, fn) {
    for (let y = 0; y < h; y++) {
      const from = (y0 + y) * WIDTH + x0;
      fn(from, from + w, y * w);
    }
  }
  #settleRow(from, to) {
    this.settled.colour.set(this.surface.colour.subarray(from * 3, to * 3), from * 3);
    this.settled.thick.set(this.surface.thick.subarray(from, to), from);
  }
  #settleAll(touched) {
    this.settled.colour.set(this.surface.colour);
    this.settled.thick.set(this.surface.thick);
    this.settled.ground = this.ground;
    this.surface.span = null;
    this.#undo.length = this.#redo.length = 0;
    this.touched = touched;
    this.notify();
  }
}
