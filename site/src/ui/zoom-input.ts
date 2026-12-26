import type {FramePlace, Zoom} from './zoom.ts';

const WHEEL = 0.01; // how much one unit of the wheel enlarges, with Ctrl or by pinching a touchpad

/** Pinching a touchpad in Safari sends these instead of a wheel. They are not in the standard types. */
interface GestureEvent extends UIEvent {
  scale: number;
  clientX: number;
  clientY: number;
}
interface ScreenPlace {
  clientX: number;
  clientY: number;
}

/** Two fingers on the canvas. ui/pointer.ts passes the touches on, because it decides which of them paint. */
export interface Pinch {
  down: (e: PointerEvent) => void;
  move: (e: PointerEvent) => void;
  up: (e: PointerEvent) => void;
  /** Are two fingers down now? */
  readonly active: boolean;
}

/** Zooms with two fingers, a touchpad or the wheel. The canvas has to be in the page already when one of them is used. */
export function attachZoom(canvas: HTMLElement, zoom: Zoom): Pinch {
  const fingers = new Map<number, ScreenPlace>();
  const inFrame = ({clientX, clientY}: ScreenPlace): FramePlace => {
    const r = canvas.parentElement!.getBoundingClientRect(); // the canvas itself moves
    return [(clientX - r.left) / r.width, (clientY - r.top) / r.height];
  };
  const measure = () => {
    const [a, b] = [...fingers.values()];
    return {
      middle: inFrame({clientX: (a.clientX + b.clientX) / 2, clientY: (a.clientY + b.clientY) / 2}),
      apart: Math.max(1, Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY)),
    };
  };

  canvas.addEventListener(
    'wheel',
    e => {
      if (e.ctrlKey) zoom.change(Math.exp(-e.deltaY * WHEEL), inFrame(e));
      else if (zoom.isOn) {
        const r = canvas.parentElement!.getBoundingClientRect(),
          [x, y] = inFrame(e);
        zoom.change(1, [x, y], [x - e.deltaX / r.width, y - e.deltaY / r.height]);
      } else return;
      e.preventDefault();
    },
    {passive: false},
  );
  let scale = 1;
  const gesture = (e: Event) => {
    e.preventDefault();
    if (fingers.size) return; // a touch screen sends these too
    const now = (e as GestureEvent).scale;
    if (e.type === 'gesturechange') zoom.change(now / scale, inFrame(e as GestureEvent));
    scale = now;
  };
  canvas.addEventListener('gesturestart', gesture);
  canvas.addEventListener('gesturechange', gesture);

  return {
    down: e => {
      if (fingers.size < 2) fingers.set(e.pointerId, e);
    },
    move: e => {
      if (!fingers.has(e.pointerId)) return;
      const before = fingers.size === 2 ? measure() : null;
      fingers.set(e.pointerId, e);
      if (!before) return;
      const now = measure();
      zoom.change(now.apart / before.apart, before.middle, now.middle);
    },
    up: e => {
      fingers.delete(e.pointerId);
    },
    get active() {
      return fingers.size === 2;
    },
  };
}
