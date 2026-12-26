import {LESSON_START} from '../data/canvas.js';
import {TOOLS} from '../data/tools.js';
import {reseed} from '../engine/index.js';
import {DemoRunner, lengthOf} from '../lessons/runner.js';
import {Observable} from '../observable.js';

const LASTS = 12000, // ms that a demo should take at least
  HAND = 1.1, // px of stroke per ms: about the speed of a hand
  FASTEST = 6.3,
  INSTANT = 1e6, // px per frame
  FRAME_MS = 26, // time to spend painting in one frame
  LONGEST_FRAME = 50;

/* Plays demos on the learner's own canvas, as one undo step. */
export class Player extends Observable {
  #runner = null;
  #frame = null;

  constructor(painting) {
    super();
    this.painting = painting;
    this.caption = '';
    this.slow = false;
    this.paused = false;
    this.onFrame = () => {}; // one listener, called for each frame that paints: too often for notify()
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
    this.paused = false;
    const speed = Math.max(HAND, Math.min(FASTEST, lengthOf(ops) / LASTS));
    const runner = (this.#runner = new DemoRunner(this.painting.surface, ops, {
      onCoat: () => this.painting.lay(LESSON_START),
      onKit: kit => {
        if (!instant) this.caption = `${kit.does}: ${TOOLS[kit.tool].name}`;
      },
    }));
    this.notify();
    let last = null;
    const frame = (this.#frame = now => {
      if (this.#runner !== runner) return;
      if (this.paused) {
        last = null;
        return;
      }
      const ms = last == null ? 16 : Math.min(LONGEST_FRAME, now - last);
      last = now;
      runner.advance(instant ? INSTANT : ms * (this.slow ? HAND : speed), performance.now() + FRAME_MS);
      if (runner.done) {
        this.stop();
        onDone();
        return;
      }
      this.onFrame();
      requestAnimationFrame(frame);
    });
    requestAnimationFrame(frame);
  }

  togglePause() {
    this.paused = !this.paused;
    if (!this.paused) requestAnimationFrame(this.#frame);
    this.notify();
  }
  toggleSlow() {
    this.slow = !this.slow;
    this.notify();
  }

  stop() {
    if (!this.#runner) return;
    this.#runner = null;
    this.caption = '';
    this.painting.commit();
    this.notify();
  }
}
