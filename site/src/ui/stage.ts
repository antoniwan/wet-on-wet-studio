import type {ToolPart} from '../data/hold.ts';
import {TOOLS, type ToolId} from '../data/tools.ts';
import {handleWidth, isStick, type Surface} from '../engine/index.ts';
import {Observable} from '../observable.ts';
import type {Studio} from '../studio/studio.ts';
import {trace, type Trace} from './guides.ts';
import {Zoom} from './zoom.ts';

/** Where the visitor's brush is over something, in the units of the surface's picture. */
export interface PointerPlace {
  surface: Surface;
  x: number;
  y: number;
  angle: number | null | undefined;
}
interface Layer {
  element: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  surface: Surface;
}

/* Draws what is on the easel: the paint, and over it the guide marks and the brush outline. */
export class Stage {
  pointer: PointerPlace | null = null;
  touched = false; // did a finger or pen make the last contact, and not a mouse?
  readonly zoom = new Zoom(); // of the canvas
  readonly drawn = new Observable(); // notifies after each frame that was drawn
  readonly overCanvas: Layer;
  readonly overPalette: Layer;
  #studio: Studio;
  #frame = 0;

  constructor(studio: Studio) {
    this.#studio = studio;
    this.overCanvas = this.#layer('over', studio.painting.surface);
    this.overPalette = this.#layer('pover', studio.palette.surface);
    this.zoom.subscribe(this.refresh);
  }

  #layer(id: string, surface: Surface): Layer {
    const element = document.createElement('canvas');
    element.id = id;
    element.width = surface.width;
    element.height = surface.height;
    return {element, ctx: element.getContext('2d')!, surface};
  }

  /** Redraws on the next frame, however often it is called. */
  refresh = () => {
    this.#frame ||= requestAnimationFrame(() => {
      this.#frame = 0;
      this.draw();
    });
  };

  draw = () => {
    const {overCanvas, overPalette, pointer} = this,
      {player, course, hand} = this.#studio;
    for (const l of [overCanvas, overPalette]) {
      if (l.element.width !== l.surface.width) l.element.width = l.surface.width;
      if (l.element.height !== l.surface.height) l.element.height = l.surface.height;
      l.surface.render();
      const {width, height} = l.surface.picture;
      if (l.element.height !== Math.round(height)) l.element.height = height;
      l.ctx.clearRect(0, 0, width, height);
    }
    if (course.guides && !player.playing) for (const guide of course.step?.guide ?? []) this.#guide(trace(guide));
    if (player.playing) {
      if (player.at) this.#outline(overCanvas, player.at);
    } else if (pointer) {
      const angle = hand.angle ?? (TOOLS[hand.tool].follow ? (pointer.angle ?? 0) : 0);
      this.#outline(pointer.surface === overCanvas.surface ? overCanvas : overPalette, {
        ...pointer,
        angle,
        tool: hand.tool,
        part: hand.part,
      });
    }
    this.drawn.notify();
  };

  /** The brush outline over the canvas, in screen px from the corner of the frame: its middle, and how far it reaches at
      most. Null while the pointer is somewhere else. */
  get brushPlace() {
    const {pointer, overCanvas, zoom} = this;
    if (pointer?.surface !== overCanvas.surface) return null;
    const {width, depth} = TOOLS[this.#studio.hand.tool],
      px = this.#scale(overCanvas),
      [left, top] = zoom.corner,
      {clientWidth, clientHeight} = overCanvas.element;
    return {x: left * clientWidth + pointer.x / px, y: top * clientHeight + pointer.y / px, reach: Math.max(width, depth) / 2 / px};
  }

  /** Canvas px per screen px, so lines look the same width at any size. */
  #scale(layer: Layer) {
    const {element, surface} = layer;
    return surface.width / (element.clientWidth || surface.width) / (layer === this.overCanvas ? this.zoom.scale : 1);
  }

  #guide({line, dots, solid, plain}: Trace) {
    const {ctx: g} = this.overCanvas,
      s = this.#scale(this.overCanvas);
    if (dots) {
      for (const [colour, radius, most] of [
        ['#fffd', 5.5, 12],
        ['#c01f4a', 3.5, 8], // canvas px: on a small screen the dots must not touch
      ] as const) {
        g.fillStyle = colour;
        for (const p of dots) {
          g.beginPath();
          g.arc(...p, Math.min(radius * s, most), 0, 7);
          g.fill();
        }
      }
      return;
    }
    if (!line) return;
    const [a, b] = line.slice(-2),
      t = Math.atan2(b[1] - a[1], b[0] - a[0]),
      head = 14 * s;
    g.lineJoin = g.lineCap = 'round';
    for (const [colour, width, dash] of [
      ['#fffd', solid ? 4 : 5.5, []],
      ['#c01f4a', solid ? 2 : 2.6, solid ? [] : [13 * s, 9 * s]],
    ] as const) {
      g.strokeStyle = colour;
      g.lineWidth = width * s;
      g.setLineDash([...dash]);
      g.beginPath();
      line.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
      g.stroke();
      g.setLineDash([]);
      if (plain) continue;
      g.beginPath();
      g.moveTo(b[0] - head * Math.cos(t - 0.5), b[1] - head * Math.sin(t - 0.5));
      g.lineTo(...b);
      g.lineTo(b[0] - head * Math.cos(t + 0.5), b[1] - head * Math.sin(t + 0.5));
      g.stroke();
    }
  }

  #outline(layer: Layer, {x, y, angle, tool, part}: {x: number; y: number; angle: number; tool: ToolId; part: ToolPart}) {
    const g = layer.ctx,
      s = this.#scale(layer),
      T = TOOLS[tool];
    const tip = isStick(tool) && part === 'corner',
      w = tip ? T.depth : T.width * (part === 'corner' ? 0.35 : 1),
      full = Math.max(T.depth, 5),
      d = part === 'edge' ? Math.max(4, full * 0.25) : full;
    g.save();
    g.transform(...layer.surface.lean(x, y), x, y);
    g.rotate(angle);
    g.beginPath();
    if (part === 'handle') g.arc(0, 0, handleWidth(T) / 2 + 1, 0, 7);
    else if (tip || T.shape === 'oval' || T.shape === 'sponge' || T.shape === 'cloth') g.ellipse(0, 0, w / 2 + 1, d / 2 + 1, 0, 0, 7);
    else if (T.shape === 'fan' && part !== 'corner') {
      g.moveTo(-w / 2, 11);
      g.quadraticCurveTo(0, -20, w / 2, 11);
      g.quadraticCurveTo(0, -6, -w / 2, 11);
    } else g.rect(-w / 2, -d / 2, w, d);
    g.restore(); // the lines are equally wide on every side, however the surface leans
    for (const [colour, width] of [
      ['#fffc', 3.4],
      ['#111', 1.5],
    ] as const) {
      g.strokeStyle = colour;
      g.lineWidth = width * s;
      g.stroke();
    }
  }
}
