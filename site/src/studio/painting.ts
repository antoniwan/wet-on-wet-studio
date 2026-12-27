import {CANVAS, STARTS, type Size, type StartKey} from '../data/canvas.ts';
import type {VarnishId} from '../data/varnish.ts';
import {Surface, type DryPaint} from '../engine/index.ts';
import {Observable} from '../observable.ts';
import type {Held} from './hand.ts';

const UNDO_BYTES = 220e6,
  UNDO_MIN = 3; // drop old steps past this much memory, but always keep a few

/** The paint of a canvas or a part of it: the wet paint, and the dry paint under the whole canvas. */
export interface Pixels {
  colour: Float32Array;
  thick: Float32Array;
  medium: Float32Array | null; // share of clear medium in the wet paint, or null where there is none
  dry: DryPaint | null;
}
interface Area {
  x0: number;
  y0: number;
  w: number;
  h: number;
}
/** The paint, the varnish and the canvas colour under one stroke, as they were on the other side of it. */
export interface UndoStep extends Area, Pixels {
  key: string; // names what the step holds now, which changes when it is undone or redone
  ground: string;
  varnish: VarnishId | null;
  held: Held | null;
}

/** Without dry paint, because steps share it. */
const bytesOf = ({w, h, medium}: UndoStep) => w * h * (medium ? 20 : 16);

const newKey = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 10);

/* The canvas and its undo history. `surface` is live; `settled` is a copy as of the last finished stroke, so that each
   undo step needs only the rectangle its stroke touched. */
export class Painting extends Observable {
  readonly surface: Surface;
  settled: Pixels & {ground: string; varnish: VarnishId | null};
  ground = CANVAS.ground;
  /** Runs after another painting, or a new one, has taken the place of this one. */
  onReplace = () => {};
  touched = false; // has anything been painted since it began?
  #undo: UndoStep[] = [];
  #redo: UndoStep[] = [];

  constructor(element: HTMLCanvasElement) {
    super();
    this.surface = new Surface(element, CANVAS.width, CANVAS.height, CANVAS.ground, CANVAS.weave, CANVAS.density);
    this.settled = {
      colour: new Float32Array(this.surface.colour),
      thick: new Float32Array(this.surface.thick),
      medium: null,
      ground: this.ground,
      dry: null,
      varnish: null,
    };
  }

  /** Lessons are drawn for one size only. */
  get fitsLessons() {
    return this.surface.width === CANVAS.width && this.surface.height === CANVAS.height;
  }

  get canUndo() {
    return this.#undo.length > 0;
  }
  get canRedo() {
    return this.#redo.length > 0;
  }

  /** Is there paint that has not been committed or cancelled yet? */
  get unsettled() {
    return this.surface.span != null;
  }

  /** Dries all paint, as one undo step. False if none is wet. */
  dryOut() {
    const S = this.surface;
    if (!S.wet) return false;
    S.dryOut();
    S.span = [0, 0, S.columns, S.rows];
    this.commit();
    return true;
  }

  /** Puts varnish on, or takes it off with null, as one undo step. Wet paint is dried first. */
  setVarnish(varnish: VarnishId | null) {
    const S = this.surface;
    if (varnish && S.wet) {
      S.dryOut();
      S.span = [0, 0, S.columns, S.rows];
    }
    S.varnish = varnish;
    this.commit();
  }

  /** The canvas as a data URL. Not toBlob: it can stall here. */
  picture(type: string, quality?: number) {
    this.surface.render();
    return this.surface.element.toDataURL(type, quality);
  }

  /** The same with one pixel per px, which is large enough to look at. */
  smallPicture(type: string, quality?: number) {
    this.surface.render();
    const {element, width, height} = this.surface,
      small = document.createElement('canvas'),
      ctx = small.getContext('2d')!;
    small.width = width;
    small.height = height;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(element, 0, 0, width, height);
    return small.toDataURL(type, quality);
  }

  /** Lays a fresh start on the live surface without settling it. Demos use this inside their one undo step. */
  lay(kind: StartKey) {
    const {ground, coat, thickness} = STARTS[kind],
      S = this.surface;
    this.#setGround(ground);
    S.clear();
    if (coat) S.coat(coat, thickness);
    S.span = [0, 0, S.columns, S.rows];
  }

  /** Begins a new painting with an empty history. */
  start(kind: StartKey, size: Size = CANVAS) {
    this.surface.resize(size.width, size.height);
    this.lay(kind);
    this.#settleAll(false);
  }

  /** Replaces everything with saved pixels, also with an empty history. */
  load({
    colour,
    thick,
    medium,
    dry,
    varnish,
    ground,
    touched,
    width,
    height,
  }: Pixels & Size & {ground: string; varnish: VarnishId | null; touched: boolean}) {
    this.surface.resize(width, height);
    this.#setGround(ground);
    this.surface.dry = dry;
    this.surface.colour.set(colour);
    this.surface.thick.set(thick);
    this.surface.medium = medium && medium.slice();
    this.surface.varnish = this.surface.wet ? null : varnish; // versions before 3.2.0 leave it on when they paint
    this.#settleAll(touched);
  }

  /** What can be undone and redone, the next one last. */
  get history(): {undo: readonly UndoStep[]; redo: readonly UndoStep[]} {
    return {undo: this.#undo, redo: this.#redo};
  }
  /** Gives a painting that was just loaded the history that it had. */
  restoreHistory(undo: UndoStep[], redo: UndoStep[]) {
    this.#undo = undo;
    this.#redo = redo;
    this.notify();
  }

  /** Makes what was painted since last time one undo step.
      @param held the brush before and after the stroke (Hand.finish), so that undo can give its paint back */
  commit(held: Held | null = null) {
    const S = this.surface,
      box = S.span;
    S.span = null;
    if (!box && this.settled.ground === this.ground && this.settled.dry === S.dry && this.settled.varnish === S.varnish) return;
    const [x0, y0, x1, y1] = box || [0, 0, 1, 1],
      w = x1 - x0,
      h = y1 - y0;
    const step: UndoStep = {
      key: newKey(),
      x0,
      y0,
      w,
      h,
      colour: new Float32Array(w * h * 3),
      thick: new Float32Array(w * h),
      medium: this.settled.medium && new Float32Array(w * h),
      ground: this.settled.ground,
      dry: this.settled.dry,
      varnish: this.settled.varnish,
      held,
    };
    this.#eachRow(step, (from, to, at) => {
      step.colour.set(this.settled.colour.subarray(from * 3, to * 3), at * 3);
      step.thick.set(this.settled.thick.subarray(from, to), at);
      if (step.medium) step.medium.set(this.settled.medium!.subarray(from, to), at);
      this.#settleRow(from, to);
    });
    this.settled.ground = this.ground;
    this.settled.dry = S.dry;
    this.settled.varnish = S.varnish;
    this.#undo.push(step);
    this.#redo.length = 0;
    let bytes = this.#undo.reduce((sum, s) => sum + bytesOf(s), 0);
    while (this.#undo.length > UNDO_MIN && bytes > UNDO_BYTES) {
      const s = this.#undo.shift()!;
      bytes -= bytesOf(s);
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
      this.#setMedium(this.settled.medium, from, from, to);
    });
    S.dry = this.settled.dry;
    S.varnish = this.settled.varnish;
    S.redraw([x0, y0, x1, y1]);
    S.span = null;
  }

  /** Both give the brush that was stored with the step, or null. */
  undo() {
    return this.#swap(this.#undo, this.#redo);
  }
  redo() {
    return this.#swap(this.#redo, this.#undo);
  }

  #swap(from: UndoStep[], to: UndoStep[]) {
    const step = from.pop();
    if (!step) return null;
    const S = this.surface,
      {x0, y0, w, h} = step;
    const medium = this.settled.medium && new Float32Array(w * h);
    this.#eachRow(step, (start, end, at) => {
      const colour = this.settled.colour.slice(start * 3, end * 3),
        thick = this.settled.thick.slice(start, end);
      S.colour.set(step.colour.subarray(at * 3, (at + w) * 3), start * 3);
      S.thick.set(step.thick.subarray(at, at + w), start);
      if (medium) medium.set(this.settled.medium!.subarray(start, end), at);
      this.#setMedium(step.medium, at, start, end);
      this.#settleRow(start, end);
      step.colour.set(colour, at * 3);
      step.thick.set(thick, at);
    });
    step.medium = medium;
    const ground = this.ground;
    if (step.ground !== ground) this.#setGround(step.ground);
    this.settled.ground = step.ground;
    step.ground = ground;
    S.dry = step.dry;
    step.dry = this.settled.dry;
    this.settled.dry = S.dry;
    S.varnish = step.varnish;
    step.varnish = this.settled.varnish;
    this.settled.varnish = S.varnish;
    step.key = newKey();
    S.redraw([x0, y0, x0 + w, y0 + h]);
    S.span = null;
    to.push(step);
    this.notify();
    return step.held;
  }

  #setGround(hex: string) {
    this.ground = hex;
    this.surface.setGround(hex);
  }
  #eachRow({x0, y0, w, h}: Area, fn: (from: number, to: number, at: number) => void) {
    for (let y = 0; y < h; y++) {
      const from = (y0 + y) * this.surface.columns + x0;
      fn(from, from + w, y * w);
    }
  }
  /** Copies a row of shares of medium to the surface. Null stands for none. */
  #setMedium(from: Float32Array | null, at: number, start: number, end: number) {
    if (from) this.surface.addMedium().set(from.subarray(at, at + end - start), start);
    else this.surface.medium?.fill(0, start, end);
  }
  #settleRow(from: number, to: number) {
    this.settled.colour.set(this.surface.colour.subarray(from * 3, to * 3), from * 3);
    this.settled.thick.set(this.surface.thick.subarray(from, to), from);
    const {medium} = this.surface;
    if (medium) (this.settled.medium ??= new Float32Array(medium.length)).set(medium.subarray(from, to), from);
    else this.settled.medium?.fill(0, from, to);
  }
  #settleAll(touched: boolean) {
    const {colour, thick} = this.surface;
    if (this.settled.thick.length !== thick.length) this.settled = {...this.settled, colour: colour.slice(), thick: thick.slice()};
    this.settled.colour.set(colour);
    this.settled.thick.set(thick);
    this.settled.medium = this.surface.medium && this.surface.medium.slice();
    this.settled.ground = this.ground;
    this.settled.dry = this.surface.dry;
    this.settled.varnish = this.surface.varnish;
    this.surface.span = null;
    this.#undo.length = this.#redo.length = 0;
    this.touched = touched;
    this.onReplace();
    this.notify();
  }
}
