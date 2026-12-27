import {Observable} from '../observable.ts';

const MOST = 6;

/** A place in the frame around the canvas, as shares of its width and height. */
export type FramePlace = readonly [x: number, y: number];

/* How far the canvas is enlarged in its frame, and which part shows. The paint does not change, only the style of the
   canvas elements. */
export class Zoom extends Observable {
  scale = 1;
  #x = 0; // of the left and top edge, as shares of the frame: 0 or less
  #y = 0;

  get isOn() {
    return this.scale > 1;
  }
  /** Where the left top corner of the canvas is, as shares of the frame. */
  get corner(): FramePlace {
    return [this.#x, this.#y];
  }
  /** For the style of the frame: css/layout.css moves the canvas with it. */
  get style() {
    return {'--zoom': this.scale, '--zoom-x': `${this.#x * 100}%`, '--zoom-y': `${this.#y * 100}%`};
  }

  /** Enlarges by `factor` and brings what was at `from` to `to`. */
  change(factor: number, from: FramePlace, to: FramePlace = from) {
    const scale = Math.min(MOST, Math.max(1, this.scale * factor)),
      grown = scale / this.scale,
      place = (edge: number, a: number, b: number) => Math.min(0, Math.max(1 - scale, b - (a - edge) * grown));
    this.#x = place(this.#x, from[0], to[0]);
    this.#y = place(this.#y, from[1], to[1]);
    this.scale = scale;
    this.notify();
  }
  /** Shows the whole canvas. */
  reset() {
    if (!this.isOn) return;
    this.scale = 1;
    this.#x = this.#y = 0;
    this.notify();
  }
}
