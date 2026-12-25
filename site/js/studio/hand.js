import {Brush, isKnife, TOOLS} from '../engine/index.js';
import {Observable} from '../observable.js';

const EMPTY = 0.05;

/** Load added by one tap on the palette. */
export const DIP = 0.32;
/** With only a corner of the tool, a tap takes this share of a load: for strong paints. */
export const SMALL_DIP = 1 / 8;

/** Thinned without liquid white: the palette has no thinner, so this kit cannot be mixed there. */
const isReadyOnly = kit => kit.thin > 0 && !kit.mix.liquid;

/* What the painter is holding: which tool, how it is held, and what paint is on it. */
export class Hand extends Observable {
  #brushes = {};
  #lastLoad = null; // the brush as it was when last loaded, for Reload
  #states = new WeakMap(); // per brush: a token for the paint it holds now, so that undo knows if it is still the same

  constructor(settings) {
    super();
    this.settings = settings;
    this.tool = 'two';
    this.part = 'full'; // 'full', 'corner' or 'edge'
    this.angle = null; // radians, or null: the tool decides
    this.pressure = settings.get('press', 50) / 100;
    this.kit = null; // the lesson kit in use: what to aim for
    this.mixing = settings.get('mix', false); // the learner mixes and washes, instead of taking up a finished mix
    this.live = null; // {press, angle} during a stroke
  }

  get brush() {
    return (this.#brushes[this.tool] ??= new Brush(this.tool));
  }
  get canReload() {
    return this.#lastLoad != null;
  }

  pick(tool) {
    if (tool !== this.tool) {
      this.tool = tool;
      this.#lastLoad = null;
      this.kit = null;
    }
    if (isKnife(tool) && this.part === 'edge') this.part = 'full';
    this.notify();
  }
  hold(part) {
    this.part = part;
    this.notify();
  }
  turn(angle) {
    this.angle = angle;
    this.notify();
  }
  press(pressure) {
    this.pressure = pressure;
    this.settings.set('press', Math.round(pressure * 100));
    this.notify();
  }

  /** Takes up a lesson kit: right tool, washed, loaded. When the learner mixes, only the right tool. */
  take(kit) {
    this.pick(kit.tool);
    this.kit = kit;
    if (!this.mixing || isReadyOnly(kit)) {
      this.brush.prepare(kit);
      this.#lastLoad = kit.mix ? this.brush.snapshot() : null;
      this.#changed();
    }
    this.notify();
  }
  /** No kit: free painting, or a step without one. */
  leaveKit() {
    this.kit = null;
    this.notify();
  }
  setMixing(on) {
    this.mixing = on;
    this.settings.set('mix', on);
    this.notify();
  }
  /** The mix to aim for, {paintKey: parts}, or null. */
  get target() {
    return this.mixing && this.kit?.mix && !isReadyOnly(this.kit) ? this.kit.mix : null;
  }

  /* A stroke. begin() gives the record that undo and redo use to give the brush its paint back. They do so only if
     the brush was not washed or loaded since, because that was the painter's own choice. */
  begin(press) {
    this.live = {press, angle: this.angle ?? 0};
    const {brush} = this;
    if (!this.#states.has(brush)) this.#changed();
    return {brush, before: brush.snapshot(), was: this.#states.get(brush)};
  }
  finish(held) {
    this.live = null;
    held.after = held.brush.snapshot();
    this.#states.set(held.brush, held);
    return held;
  }
  /** Ends a stroke that did not count. */
  cancel(held) {
    this.live = null;
    held.brush.restore(held.before);
  }
  putBack(held) {
    if (this.#states.get(held.brush) !== held) return;
    held.brush.restore(held.before);
    this.#states.set(held.brush, held.was);
    this.notify();
  }
  putForward(held) {
    if (this.#states.get(held.brush) !== held.was) return;
    held.brush.restore(held.after);
    this.#states.set(held.brush, held);
    this.notify();
  }
  #changed() {
    this.#states.set(this.brush, {});
  }

  /** Mixes paint from the palette into the brush: {colour, parts, amount}. */
  load(paint) {
    this.brush.add(paint, paint.amount);
    this.#lastLoad = this.brush.snapshot();
    this.#changed();
    this.notify();
  }
  wash() {
    this.brush.wash();
    this.#changed();
    this.notify();
  }
  reload() {
    if (this.#lastLoad) {
      this.brush.restore(this.#lastLoad);
      this.#changed();
      this.notify();
    }
  }
  /** After mixing on the palette: what is on the brush now is what Reload brings back. */
  rememberLoad() {
    this.live = null;
    this.#changed();
    this.#lastLoad = this.brush.level() > EMPTY ? this.brush.snapshot() : null;
    this.notify();
  }

  get name() {
    return TOOLS[this.tool].name;
  }
}
