import {LESSON_START} from '../data/canvas.ts';
import type {Kit} from '../data/lessons/common.ts';
import {TOOLS} from '../data/tools.ts';
import {reseed} from '../engine/index.ts';
import type {Op} from '../lessons/demo.ts';
import {DemoRunner, lengthOf} from '../lessons/runner.ts';
import {Observable} from '../observable.ts';
import type {Painting} from './painting.ts';

const LASTS = 12000, // ms that a demo should take at least
  HAND = 1.1, // px of stroke per ms: about the speed of a hand
  FASTEST = 6.3,
  INSTANT = 1e6, // px per frame
  FRAME_MS = 26, // time to spend painting in one frame
  LONGEST_FRAME = 50;

interface PlayOptions {
  caption: string;
  /** paint as fast as possible, to catch up */
  instant?: boolean;
  /** only if it was not stopped early */
  onDone?: () => void;
}

/* Plays demos on the learner's own canvas, as one undo step. */
export class Player extends Observable {
  caption = '';
  slow = false;
  paused = false;
  onFrame = () => {}; // one listener, called for each frame that paints: too often for notify()
  #painting: Painting;
  #runner: DemoRunner | null = null;
  #frame: FrameRequestCallback = () => {};

  constructor(painting: Painting) {
    super();
    this.#painting = painting;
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

  play(ops: Op[], {caption, instant = false, onDone = () => {}}: PlayOptions) {
    this.stop();
    reseed(4242);
    this.caption = caption;
    this.paused = false;
    const speed = Math.max(HAND, Math.min(FASTEST, lengthOf(ops) / LASTS));
    const runner = (this.#runner = new DemoRunner(this.#painting.surface, ops, {
      onCoat: () => this.#painting.lay(LESSON_START),
      onKit: (kit: Kit) => {
        if (!instant) this.caption = `${kit.does}: ${TOOLS[kit.tool].name}`;
      },
    }));
    this.notify();
    let last: number | null = null;
    const frame = (this.#frame = (now: number) => {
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
    this.#painting.commit();
    this.notify();
  }
}
