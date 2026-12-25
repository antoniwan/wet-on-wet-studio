import {Brush, isKnife, TOOLS} from '../engine/index.js';
import {Observable} from '../observable.js';

const EMPTY = 0.05;

/** Load added by one tap on the palette. */
export const DIP = 0.32;

/* What the painter is holding: which tool, how it is held, and what paint is on it. */
export class Hand extends Observable {
  #brushes = {};
  #lastLoad = null; // the brush as it was when last loaded, for Reload

  constructor(settings) {
    super();
    this.settings = settings;
    this.tool = 'two';
    this.part = 'full'; // 'full', 'corner' or 'edge'
    this.angle = null; // radians, or null: the tool decides
    this.pressure = settings.get('press', 50) / 100;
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

  /** Takes up a lesson kit: right tool, washed, loaded. */
  take(kit) {
    this.pick(kit.tool);
    this.brush.prepare(kit);
    this.#lastLoad = kit.mix ? this.brush.snapshot() : null;
    this.notify();
  }
  /** Mixes paint from the palette into the brush: {colour, parts, amount}. */
  load(paint) {
    this.brush.add(paint, paint.amount);
    this.#lastLoad = this.brush.snapshot();
    this.notify();
  }
  wash() {
    this.brush.wash();
    this.notify();
  }
  reload() {
    if (this.#lastLoad) {
      this.brush.restore(this.#lastLoad);
      this.notify();
    }
  }
  /** After mixing on the palette: what is on the brush now is what Reload brings back. */
  rememberLoad() {
    this.#lastLoad = this.brush.level() > EMPTY ? this.brush.snapshot() : null;
    this.notify();
  }

  get name() {
    return TOOLS[this.tool].name;
  }
}
