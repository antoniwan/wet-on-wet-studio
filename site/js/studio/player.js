import {reseed, TOOLS} from '../engine/index.js';
import {DemoRunner} from '../lessons/runner.js';
import {Observable} from '../observable.js';

const WATCH = 105,
  INSTANT = 1e6,
  FRAME_MS = 26; // px of stroke per frame, and time to spend on it

/* Plays demos on the learner's own canvas, as one undo step. */
export class Player extends Observable {
  #runner = null;

  constructor(painting) {
    super();
    this.painting = painting;
    this.caption = '';
  }

  get playing() {
    return this.#runner != null;
  }
  get at() {
    return this.#runner?.at ?? null;
  }

  /** The brush the demo is painting with. */
  get brush() {
    return this.#runner?.brush ?? null;
  }

  /** @param instant paint as fast as possible, to catch up   @param onDone only if it was not stopped early */
  play(ops, {caption, instant = false, onDone = () => {}}) {
    this.stop();
    reseed(4242);
    this.caption = caption;
    const runner = (this.#runner = new DemoRunner(this.painting.surface, ops, {
      onCoat: () => this.painting.lay('white'),
      onKit: kit => {
        if (!instant) this.caption = `${kit.does}: ${TOOLS[kit.tool].name}`;
      },
    }));
    this.notify();
    const frame = () => {
      if (this.#runner !== runner) return;
      runner.advance(instant ? INSTANT : WATCH, performance.now() + FRAME_MS);
      if (runner.done) {
        this.stop();
        onDone();
        return;
      }
      this.onFrame?.();
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  }

  stop() {
    if (!this.#runner) return;
    this.#runner = null;
    this.caption = '';
    this.painting.commit();
    this.notify();
  }
}
