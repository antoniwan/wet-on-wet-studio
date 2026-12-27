import {CANVAS} from '../data/canvas.ts';
import type {Kit} from '../data/lessons/common.ts';
import {TOOLS} from '../data/tools.ts';
import {followAngle, mix, screenColour} from '../engine/index.ts';
import {strokesWith, type StrokeOp} from '../lessons/demo.ts';
import type {Course} from '../studio/course.ts';
import {footprint, type ToolPlace} from './footprint.ts';

/* Shows where the paint of a kit goes, without painting: the area that the demo paints with it, and an outline of the
   tool that repeats the demo's strokes. Both come from the demo, so a lesson needs no extra data for it. */
const WAIT_MS = 90, // so that a pointer on its way to something else shows nothing
  BRIEF_MS = 3000, // after a tap with a finger
  SPEED = [0.7, 2], // px per ms: about the speed of a hand, and the fastest that the eye can follow
  LASTS_MS = 8000, // for all strokes, if the speed allows it
  TAP_MS = 130,
  LIFT_MS = 180; // between two strokes

const CELL = 2, // px of the canvas per pixel of the area
  GAP = 0.12, // of the tool's width: how far a gap between strokes reaches that still counts as painted
  GAP_CELLS = [1, 6], // the least and the most
  LINE = 1, // cells: the dark edge, and the light one around it
  SHADE = [17, 17, 17, 48], // over the rest of the canvas, so that white paint shows on white
  STRIPES = 14; // cells from one stripe to the next, where the brush is clean

type Timed = ToolPlace & {ms: number};
interface Shown {
  area: HTMLCanvasElement;
  places: Timed[];
  /** of all places together */
  ms: number;
  began: number;
}

/** Where the tool is during these strokes, and at what time. */
export function placesOf(kit: Kit, strokes: StrokeOp[]): {places: Timed[]; ms: number} {
  const {follow, spacing} = TOOLS[kit.tool],
    places: Timed[] = [];
  const lengthOf = ({pts}: StrokeOp) => pts.reduce((sum, [x, y], i) => (i ? sum + Math.hypot(x - pts[i - 1][0], y - pts[i - 1][1]) : 0), 0),
    length = strokes.reduce((sum, stroke) => sum + lengthOf(stroke), 0),
    speed = Math.min(SPEED[1], Math.max(SPEED[0], length / LASTS_MS));
  let ms = 0;
  for (const {pts, dab, angle: fixed, part = 'full'} of strokes) {
    let angle = fixed ?? null;
    const add = (x: number, y: number) => places.push({x, y, angle: angle ?? 0, tool: kit.tool, part, ms});
    if (dab) {
      add(...pts[0]);
      ms += TAP_MS;
      continue;
    }
    for (let i = 1; i < pts.length; i++) {
      const [[x0, y0], [x1, y1]] = [pts[i - 1], pts[i]],
        d = Math.hypot(x1 - x0, y1 - y0),
        steps = Math.max(1, Math.round(d / spacing));
      for (let s = 0; s <= steps; s++) {
        if (fixed == null && follow && part !== 'handle') angle = followAngle(angle, x1 - x0, y1 - y0);
        add(x0 + ((x1 - x0) * s) / steps, y0 + ((y1 - y0) * s) / steps);
        ms += d / steps / speed;
      }
    }
    ms += LIFT_MS;
  }
  return {places, ms};
}

/** Every cell with a marked cell at most `reach` cells away. Distances are counted in steps to the 8 cells around one. */
function grow(cells: Uint8Array, width: number, reach: number): Uint8Array {
  const row = width + 2, // with a cell more on every side, so that each cell has 8 around it
    height = cells.length / width,
    away = new Float32Array(row * (height + 2)).fill(1e6),
    out = new Uint8Array(cells.length),
    {min, SQRT2} = Math;
  for (let y = 0, i = 0; y < height; y++)
    for (let x = 0, a = (y + 1) * row + 1; x < width; x++, i++, a++)
      away[a] = cells[i] ? 0 : min(away[a - 1] + 1, away[a - row] + 1, away[a - row - 1] + SQRT2, away[a - row + 1] + SQRT2);
  for (let y = height - 1, i = cells.length - 1; y >= 0; y--)
    for (let x = width - 1, a = (y + 1) * row + width; x >= 0; x--, i--, a--) {
      away[a] = min(away[a], away[a + 1] + 1, away[a + row] + 1, away[a + row + 1] + SQRT2, away[a + row - 1] + SQRT2);
      if (away[a] <= reach) out[i] = 1;
    }
  return out;
}
const invert = (cells: Uint8Array) => cells.map(v => 1 - v);

/** A picture of all these places together, in the colour of the kit, or striped for a clean brush. */
function areaOf(kit: Kit, places: ToolPlace[]): HTMLCanvasElement {
  const element = document.createElement('canvas'),
    g = element.getContext('2d', {willReadFrequently: true})!,
    width = (element.width = CANVAS.width / CELL),
    height = (element.height = CANVAS.height / CELL);
  for (const {x, y, angle, tool, part} of places) {
    g.setTransform(1 / CELL, 0, 0, 1 / CELL, x / CELL, y / CELL);
    g.rotate(angle);
    footprint(g, tool, part);
    g.fill();
  }
  const image = g.getImageData(0, 0, width, height),
    {data} = image;
  const painted = new Uint8Array(width * height).map((_, i) => (data[i * 4 + 3] > 90 ? 1 : 0)),
    gap = Math.min(GAP_CELLS[1], Math.max(GAP_CELLS[0], (TOOLS[kit.tool].width * GAP) / CELL)),
    inside = invert(grow(invert(grow(painted, width, gap)), width, gap)),
    dark = grow(inside, width, LINE),
    light = grow(dark, width, LINE),
    colour = kit.mix && screenColour(mix(kit.mix));
  for (let i = 0; i < inside.length; i++) {
    let [r, g, b, alpha] = SHADE;
    if (inside[i]) {
      const stripe = ((i % width) + Math.floor(i / width)) % STRIPES;
      if (colour) [r, g, b, alpha] = [...colour, 160];
      else if (stripe < 2) [r, g, b, alpha] = [17, 17, 17, 130];
      else [r, g, b, alpha] = [255, 255, 255, 70];
    } else if (dark[i]) [r, g, b, alpha] = [17, 17, 17, 190];
    else if (light[i]) [r, g, b, alpha] = [255, 255, 255, 200];
    data.set([r, g, b, alpha], i * 4);
  }
  g.putImageData(image, 0, 0);
  return element;
}

export class KitPreview {
  shown: Shown | null = null;
  #course: Course;
  #onChange: () => void;
  #timer: ReturnType<typeof setTimeout> | undefined;

  constructor(course: Course, onChange: () => void) {
    this.#course = course;
    this.#onChange = onChange;
  }

  /** Until `hide`. */
  show(kit: Kit) {
    clearTimeout(this.#timer);
    this.#timer = setTimeout(() => this.#show(kit), WAIT_MS);
  }
  showBriefly(kit: Kit) {
    clearTimeout(this.#timer);
    this.#show(kit);
    this.#timer = setTimeout(() => this.hide(), BRIEF_MS);
  }
  hide() {
    clearTimeout(this.#timer);
    if (!this.shown) return;
    this.shown = null;
    this.#onChange();
  }

  /** Where the outline of the tool is now. It starts again at the end. Null for people who asked for less motion. */
  place(now: number): ToolPlace | null {
    if (!this.shown || matchMedia('(prefers-reduced-motion: reduce)').matches) return null;
    const {places, ms, began} = this.shown,
      at = Math.max(0, now - began) % ms;
    let [low, high] = [0, places.length - 1]; // the last place that began before `at`
    while (low < high) {
      const middle = Math.ceil((low + high) / 2);
      if (places[middle].ms <= at) low = middle;
      else high = middle - 1;
    }
    return places[low];
  }

  #show(kit: Kit) {
    const {lesson, index} = this.#course,
      strokes = lesson ? strokesWith(kit, lesson, index) : [];
    if (!strokes.length) return;
    const {places, ms} = placesOf(kit, strokes);
    this.shown = {area: areaOf(kit, places), places, ms, began: performance.now()};
    this.#onChange();
  }
}
