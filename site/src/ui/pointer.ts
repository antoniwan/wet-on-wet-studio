import type {ToolId} from '../data/tools.ts';
import {Brush, isStick, Stroke, type Surface} from '../engine/index.ts';
import type {Held} from '../studio/hand.ts';
import type {Studio} from '../studio/studio.ts';
import type {Stage} from './stage.ts';
import type {Zoom} from './zoom.ts';
import {attachZoom} from './zoom-input.ts';

/* A tap becomes a stroke once the pointer has clearly moved. Screen px, because a finger rolls the same distance on
   any screen. A pointer held down longer than SLOW_MS is being placed with care, so it needs less. */
const SLIP: Record<string, number> = {touch: 10, pen: 5, mouse: 4},
  SLOW_MS = 250,
  SLOW_SLIP = 4;
const PINCH_MS = 300; // a second finger this soon means a pinch, not paint
const PEN_CURVE = 1.4, // above 1, a pen needs less force for a medium pressure. Its full force is always full pressure
  PEN_MIN = 0.08,
  PEN_QUIET_MS = 2000, // for this long after a pen was used, a touch is taken for a palm
  DUSTER: ToolId = 'fil', // the clean brush for charcoal
  ERASER = 5; // the number of the "button" at the other end of a pen

interface Handlers {
  /** after a stroke or tap, with the brush record from Hand.begin */
  onEnd: (held: Held) => void;
  /** may handle a tap itself, and then returns true. Gets the place on the surface */
  onTap?: (x: number, y: number) => boolean;
  /** to take back unfinished paint */
  onCancel?: () => void;
  /** before the first contact. False: the tool in hand does nothing here */
  onStart?: () => boolean | void;
  /** enlarged by two fingers, a touchpad or the wheel */
  zoom?: Zoom;
}
interface HandStroke {
  stroke: Stroke;
  pointerId: number;
  type: string;
  x0: number;
  y0: number;
  t0: number;
  held: Held;
  press: number;
  moved: boolean;
  eraser: boolean;
  onCancel: () => void;
}

/* Paints by hand with a mouse, finger or pen, on the canvas and on the palette. One stroke at a time. */
export class PointerPainter {
  #studio: Studio;
  #stage: Stage;
  #stroke: HandStroke | null = null;
  #penAt = -Infinity; // time of the last event from a pen
  #cleanBrushes: Partial<Record<ToolId, Brush>> = {}; // for the eraser

  constructor(studio: Studio, stage: Stage) {
    this.#studio = studio;
    this.#stage = stage;
  }

  attach(element: HTMLElement, surface: Surface, {onEnd, onTap = () => false, onCancel = () => {}, onStart = () => {}, zoom}: Handlers) {
    const pinch = zoom && attachZoom(element, zoom);
    const at = (e: PointerEvent): [number, number] => {
      const r = element.getBoundingClientRect(),
        {width, height} = surface.picture;
      return [((e.clientX - r.left) * width) / r.width, ((e.clientY - r.top) * height) / r.height];
    };
    const point = (e: PointerEvent) => {
      const [x, y] = at(e);
      this.#stage.pointer = {surface, x, y, angle: this.#stroke?.stroke.angle};
    };

    element.addEventListener('pointerdown', e => {
      const eraser = e.pointerType === 'pen' && e.button === ERASER;
      if (e.pointerType === 'pen') {
        this.#penAt = e.timeStamp;
        if (this.#stroke?.type === 'touch') this.#cancel(this.#stroke); // it was a palm
      } else if (e.pointerType === 'touch' && e.timeStamp - this.#penAt < PEN_QUIET_MS) return; // a palm
      const pinched = !!this.#stroke;
      if (this.#stroke) {
        if (!this.#isPinch(this.#stroke, e)) return;
        this.#cancel(this.#stroke);
      }
      if (e.pointerType === 'touch') pinch?.down(e);
      if (e.button && !eraser) return;
      e.preventDefault();
      if (e.pointerType === 'touch' && (pinched || pinch?.active)) return;
      if (this.#studio.player.playing) {
        this.#studio.say('A demo is playing. Press Stop to paint.');
        return;
      }
      if (this.#studio.keeper.busy) return;
      if (!eraser && onStart() === false) return;
      try {
        element.setPointerCapture(e.pointerId);
      } catch {
        /* it already left */
      }
      if (eraser) this.#studio.say('The eraser of the pen works as a clean brush.');
      this.#stage.touched = e.pointerType !== 'mouse';
      const {hand} = this.#studio,
        [x, y] = surface.locate(...at(e)),
        press = this.#press(e),
        held = hand.begin(press),
        {angle, part} = hand;
      const stroke = eraser
        ? new Stroke(surface, this.#cleanBrush(hand.tool), {angle, part: part === 'handle' ? 'full' : part}) // its hairs wipe
        : new Stroke(surface, hand.brush, {angle, part});
      stroke.to(x, y, press);
      this.#stroke = {
        stroke,
        pointerId: e.pointerId,
        type: e.pointerType,
        x0: e.clientX,
        y0: e.clientY,
        t0: e.timeStamp,
        held,
        press,
        moved: false,
        eraser,
        onCancel,
      };
      point(e);
      this.#stage.refresh();
    });

    element.addEventListener('pointermove', e => {
      if (e.pointerType === 'pen') this.#penAt = e.timeStamp;
      if (e.pointerType === 'touch') pinch?.move(e);
      if (e.pointerType === 'touch' && !this.#stroke) return;
      const s = this.#stroke;
      if (s?.pointerId === e.pointerId) {
        if (e.pointerType === 'mouse' && !e.buttons) {
          end(e); // the button was let go where the page could not see it, for example in a menu
          return;
        }
        const steps = e.getCoalescedEvents?.() ?? [];
        for (const c of steps.length ? steps : [e]) {
          s.press = Math.max(s.press, this.#press(c));
          if (!s.moved && !this.#hasLeft(s, c)) continue;
          s.moved = true;
          s.stroke.curveTo(...surface.locate(...at(c)), this.#press(c));
        }
        this.#studio.hand.move(this.#press(e), s.stroke.angle);
      }
      point(e);
      this.#stage.refresh();
    });

    const end = (e: PointerEvent) => {
      pinch?.up(e);
      if (e.pointerType === 'pen') this.#penAt = e.timeStamp;
      const s = this.#stroke;
      if (s?.pointerId !== e.pointerId) return;
      if (s.moved) s.stroke.finish();
      else if (s.eraser || !onTap(s.stroke.x!, s.stroke.y)) s.stroke.dab(s.press);
      this.#stroke = null;
      if (e.pointerType === 'touch') this.#stage.pointer = null;
      onEnd(s.held);
      this.#stage.refresh();
    };
    element.addEventListener('pointerup', end);
    element.addEventListener('pointercancel', end);
    element.addEventListener('pointerleave', () => {
      if (!this.#stroke) {
        this.#stage.pointer = null;
        this.#stage.refresh();
      }
    });
  }

  #press(e: PointerEvent) {
    return e.pointerType === 'pen' ? Math.max(PEN_MIN, 1 - (1 - e.pressure) ** PEN_CURVE) : this.#studio.hand.pressure;
  }

  #hasLeft(s: HandStroke, e: PointerEvent) {
    const slip = SLIP[e.pointerType] ?? SLIP.mouse;
    return Math.hypot(e.clientX - s.x0, e.clientY - s.y0) >= (e.timeStamp - s.t0 > SLOW_MS ? Math.min(slip, SLOW_SLIP) : slip);
  }

  #cleanBrush(inHand: ToolId) {
    const tool = isStick(inHand) ? DUSTER : inHand,
      brush = (this.#cleanBrushes[tool] ??= new Brush(tool));
    brush.wash();
    return brush;
  }

  /** Is this second finger part of a pinch, and not laid down during a stroke? */
  #isPinch(s: HandStroke, e: PointerEvent) {
    return e.pointerType === 'touch' && s.type === 'touch' && e.timeStamp - s.t0 <= PINCH_MS;
  }

  /** Takes back a stroke that was not meant. */
  #cancel(s: HandStroke) {
    this.#stroke = null;
    this.#stage.pointer = null;
    this.#studio.hand.cancel(s.held);
    s.onCancel();
    this.#stage.refresh();
  }
}
