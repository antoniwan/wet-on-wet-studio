import type {Guide} from '../data/lessons/common.ts';
import {TOOLS} from '../data/tools.ts';
import type {Surface} from '../engine/index.ts';
import {Observable} from '../observable.ts';
import type {Studio} from '../studio/studio.ts';
import {drawnBrush} from './aim.ts';
import {footprint, type ToolPlace} from './footprint.ts';
import {trace, type Trace} from './guides.ts';
import {KitPreview} from './kit-preview.ts';
import {Zoom} from './zoom.ts';

const BRUSH_MS = 100; // drawing the brush in use takes about as long as drawing the paint, so not on every frame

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
  shown: string; // the outlines on it, as text, or '' if it has to be drawn again anyway
  under: HTMLCanvasElement | null; // what is on it below the outlines
}

/* Draws what is on the easel: the paint, and over it the guide marks or the preview of a kit, and the brush outline. */
export class Stage {
  pointer: PointerPlace | null = null;
  touched = false; // did a finger or pen make the last contact, and not a mouse?
  readonly zoom = new Zoom(); // of the canvas
  readonly preview: KitPreview; // where the colour of a lesson step goes
  readonly drawn = new Observable(); // notifies after each frame that was drawn
  readonly brush = new Observable(); // notifies when the brush in use looks different, during a stroke at most every BRUSH_MS
  readonly overCanvas: Layer;
  readonly overPalette: Layer;
  #studio: Studio;
  #frame = 0;
  #brushShown = {as: '', at: 0};
  #brushTimer: ReturnType<typeof setTimeout> | undefined;
  #guides = {key: '', element: document.createElement('canvas')}; // the guide marks of one step, as they were drawn last

  constructor(studio: Studio) {
    this.#studio = studio;
    this.overCanvas = this.#layer('over', studio.painting.surface);
    this.overPalette = this.#layer('pover', studio.palette.surface);
    this.zoom.subscribe(this.refresh);
    this.preview = new KitPreview(studio.course, this.refresh);
  }

  #layer(id: string, surface: Surface): Layer {
    const element = document.createElement('canvas');
    element.id = id;
    element.width = surface.width;
    element.height = surface.height;
    return {element, ctx: element.getContext('2d')!, surface, shown: '', under: null};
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
      {player, course, hand} = this.#studio,
      onCanvas: ToolPlace[] = [],
      onPalette: ToolPlace[] = [];
    let under: HTMLCanvasElement | null = null;
    for (const {surface} of [overCanvas, overPalette]) surface.render();
    if (player.playing) {
      if (player.at) onCanvas.push(player.at);
    } else {
      const {shown} = this.preview;
      if (shown) {
        under = shown.area;
        const place = this.preview.place(performance.now());
        if (place) {
          onCanvas.push(place);
          this.refresh(); // the outline moves until the preview is hidden
        }
      } else if (course.guides && course.step?.guide.length) under = this.#guidesOf(course.step.guide, `${course.id} ${course.index}`);
      if (pointer) {
        const {x, y} = pointer,
          {tool, part} = hand,
          angle = hand.angle ?? (TOOLS[tool].follow ? (pointer.angle ?? 0) : 0);
        (pointer.surface === overCanvas.surface ? onCanvas : onPalette).push({x, y, angle, tool, part});
      }
    }
    this.#cover(overCanvas, under, onCanvas);
    this.#cover(overPalette, null, onPalette);
    this.drawn.notify();
    this.#showBrush();
  };

  #showBrush = () => {
    clearTimeout(this.#brushTimer);
    const as = drawnBrush(this.#studio),
      now = performance.now(),
      wait = this.#studio.hand.live || this.#studio.player.playing ? this.#brushShown.at + BRUSH_MS - now : 0;
    if (as === this.#brushShown.as) return;
    if (wait > 0) {
      this.#brushTimer = setTimeout(this.#showBrush, wait);
      return;
    }
    this.#brushShown = {as, at: now};
    this.brush.notify();
  };

  /** Shows this over a surface, unless it is there already. */
  #cover(layer: Layer, under: HTMLCanvasElement | null, outlines: ToolPlace[]) {
    const {element, ctx, surface} = layer,
      {width, height} = surface.picture,
      s = this.#scale(layer),
      shown = JSON.stringify([width, height, s, outlines, outlines.map(({x, y}) => surface.lean(x, y))]);
    if (layer.shown === shown && layer.under === under) return;
    layer.shown = shown;
    layer.under = under;
    if (element.width !== width) element.width = width;
    if (element.height !== Math.round(height)) element.height = height;
    ctx.clearRect(0, 0, width, height);
    if (under) ctx.drawImage(under, 0, 0, width, height);
    for (const place of outlines) this.#outline(layer, place);
  }

  /** The guide marks of a step, drawn once for each size on screen. */
  #guidesOf(guides: readonly Guide[], step: string) {
    const {width, height} = this.overCanvas.surface.picture,
      s = this.#scale(this.overCanvas),
      key = [step, width, height, s].join();
    if (this.#guides.key !== key) {
      const {element} = this.#guides,
        g = element.getContext('2d')!;
      element.width = width; // this also clears it
      element.height = height;
      for (const guide of guides) this.#guide(g, s, trace(guide));
      this.#guides.key = key;
      this.overCanvas.shown = '';
    }
    return this.#guides.element;
  }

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

  #guide(g: CanvasRenderingContext2D, s: number, {line, dots, solid, plain}: Trace) {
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

  #outline(layer: Layer, {x, y, angle, tool, part}: ToolPlace) {
    const g = layer.ctx,
      s = this.#scale(layer);
    g.save();
    g.transform(...layer.surface.lean(x, y), x, y);
    g.rotate(angle);
    footprint(g, tool, part);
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
