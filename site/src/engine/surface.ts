import type {Mix} from '../data/paints.ts';
import {absorb, DEPTH, DEPTH_MAX, DEPTH_SIZE, mix, LUT, LUT_MAX, LUT_SIZE, PARTS, type Rgb} from './colour.ts';
import {lightOn} from './light.ts';
import {apart, noise, random} from './random.ts';

const RISE = 1.5, // px that one unit of thickness stands up, for the light
  THREAD = 2.5, // width of a thread of the cloth, px
  SHINE_DARK = 14, // how much a highlight adds, of 255: to black paint, and per unit of value to lighter paint
  SHINE_LIGHT = 0.12;

/** How much of the ground paint hides, by its thickness from 0 to 1. */
const COVER_SIZE = 4096,
  COVER = Float32Array.from({length: COVER_SIZE + 1}, (_, i) => 1 - Math.exp((-i / COVER_SIZE) * 9));

/** x0, y0, x1, y1 */
export type Box = [number, number, number, number];

const grow = (box: Box | null, x0: number, y0: number, x1: number, y1: number): Box =>
  box ? [Math.min(box[0], x0), Math.min(box[1], y0), Math.max(box[2], x1), Math.max(box[3], y1)] : [x0, y0, x1, y1];

/** The cloth of a canvas. It decides where a dry brush and a knife leave gaps. */
function weaveCloth(width: number, height: number) {
  const tooth = new Float32Array(width * height), // cloth bumps: a dry canvas skips over them
    threads = new Float32Array(width * height), // height of the woven threads, 0 to 1, for the light only
    breaks = new Float32Array(width * height); // where a knife's paint breaks
  const coarse = noise(width, height, 5.5),
    fine = noise(width, height, 2.6);
  for (let y = 0, i = 0; y < height; y++)
    for (let x = 0; x < width; x++, i++) {
      tooth[i] = 0.5 + 0.25 * Math.sin(x * 1.57) * Math.cos(y * 1.57) + 0.5 * (random() - 0.5);
      const across = (Math.floor(x / THREAD) + Math.floor(y / THREAD)) & 1; // threads pass over and under each other
      threads[i] = Math.abs(Math.sin(((across ? x : y) / THREAD) * Math.PI));
      breaks[i] = Math.min(1, Math.max(0, (coarse[i] * 0.6 + fine[i] * 0.4 - 0.22) / 0.56));
    }
  return {width, height, tooth, threads, breaks};
}
type Cloth = ReturnType<typeof weaveCloth>;
const CLOTH_SEED = 7;

/* Wet paint on something flat: the canvas or the palette. Every pixel holds a colour and a thickness. */
export class Surface {
  width!: number;
  height!: number;
  readonly element: HTMLCanvasElement;
  readonly ctx: CanvasRenderingContext2D;
  readonly weave: number;
  colour!: Float32Array; // absorption r, g, b
  thick!: Float32Array;
  tooth!: Float32Array;
  threads!: Float32Array;
  breaks!: Float32Array;
  #firstCloth: Cloth;
  protected image!: ImageData;
  #heights?: Float32Array; // working space for the light
  ground!: Rgb; // colour under the paint, as absorption: set it with setGround
  grab = 1; // how eagerly a brush loads from here
  parts: Float32Array | null = null; // what each pixel's paint is mixed from, if recorded: see recordParts
  dirty: Box | null = null; // box to redraw
  span: Box | null = null; // box painted since the owner last cleared it

  /** @param weave how strongly the cloth shows through, about 0 to .05 */
  constructor(element: HTMLCanvasElement, width: number, height: number, groundHex: string, weave: number) {
    this.element = element;
    this.ctx = element.getContext('2d')!;
    this.weave = weave;
    this.#firstCloth = weaveCloth(width, height);
    this.#stretch(this.#firstCloth);
    this.setGround(groundHex);
    this.clear();
  }

  /** Another size, with no paint on it. The same size always has the same cloth, so a saved painting looks the same when
      it is opened again. Not for a surface that records parts. */
  resize(width: number, height: number) {
    if (width === this.width && height === this.height) return;
    const first = this.#firstCloth;
    this.#stretch(first.width === width && first.height === height ? first : apart(CLOTH_SEED, () => weaveCloth(width, height)));
    this.span = null;
    this.clear();
  }
  #stretch({width, height, tooth, threads, breaks}: Cloth) {
    this.width = this.element.width = width;
    this.height = this.element.height = height;
    this.image = this.ctx.createImageData(width, height);
    this.colour = new Float32Array(width * height * 3);
    this.thick = new Float32Array(width * height);
    this.#heights = undefined;
    this.tooth = tooth;
    this.threads = threads;
    this.breaks = breaks;
  }

  /** Starts recording what the paint is mixed from: one share per entry of PARTS, for every pixel. */
  recordParts() {
    return (this.parts = new Float32Array(this.width * this.height * PARTS.length));
  }

  /** The canvas that shows the picture of the surface, and the size of the picture in the units of locate(). */
  get picture() {
    return {element: this.element, width: this.width, height: this.height};
  }
  /** Where on the surface a point of the picture is. The same place, when seen from straight above. */
  locate(x: number, y: number): [number, number] {
    return [x, y];
  }
  /** How something flat on the surface looks at a point of the picture: where a step to the right goes, and a step towards
      the painter. */
  lean(_x: number, _y: number): [rightX: number, rightY: number, nearX: number, nearY: number] {
    return [1, 0, 0, 1];
  }

  /** The colour under the paint. Does not touch the paint. */
  setGround(hex: string) {
    this.ground = absorb(hex);
    this.redrawAll();
  }

  clear() {
    this.thick.fill(0);
    this.parts?.fill(0);
    for (let i = 0; i < this.colour.length; i += 3) this.colour.set(this.ground, i);
    this.redrawAll();
  }

  /** Covers everything with one even, wet film. */
  coat(parts: Mix, thickness: number) {
    const c = mix(parts);
    for (let i = 0; i < this.thick.length; i++) {
      this.thick[i] = thickness * (0.92 + 0.16 * this.breaks[i]);
      this.colour.set(c, i * 3);
    }
    this.redrawAll();
  }

  redrawAll() {
    this.dirty = [0, 0, this.width, this.height];
  }

  /** Notes that a box of paint changed. */
  mark(x0: number, y0: number, x1: number, y1: number) {
    x0 = Math.max(0, x0 | 0);
    y0 = Math.max(0, y0 | 0);
    x1 = Math.min(this.width, Math.ceil(x1));
    y1 = Math.min(this.height, Math.ceil(y1));
    if (x1 <= x0 || y1 <= y0) return;
    this.dirty = grow(this.dirty, x0, y0, x1, y1);
    this.span = grow(this.span, x0, y0, x1, y1);
  }

  /** Height of the paint in px, with the cloth under it, averaged with its neighbours: single bristle marks would
      look like spikes. */
  #smooth(x0: number, y0: number, x1: number, y1: number) {
    const {width: w, height: h, thick, threads, weave} = this,
      heights = (this.#heights ??= new Float32Array(w * h));
    for (let y = y0; y < y1; y++) {
      const u = y ? -w : 0,
        d = y < h - 1 ? w : 0;
      for (let x = x0, i = y * w + x0; x < x1; x++, i++) {
        const l = x ? -1 : 0,
          r = x < w - 1 ? 1 : 0,
          sides = thick[i + l] + thick[i + r] + thick[i + u] + thick[i + d],
          corners = thick[i + l + u] + thick[i + r + u] + thick[i + l + d] + thick[i + r + d],
          mean = (thick[i] * 4 + sides * 2 + corners) / 16;
        heights[i] = RISE * (mean + (threads[i] * weave) / (1 + 6 * mean));
      }
    }
    return heights;
  }

  /** Draws the changed box, lit from the top left so that thick paint shows ridges. */
  render() {
    const box = this.dirty;
    if (!box) return;
    this.dirty = null;
    const {width: w, height: h, colour, thick, ground} = this,
      px = this.image.data,
      deep = DEPTH_SIZE / DEPTH_MAX,
      scale = LUT_SIZE / LUT_MAX;
    const x0 = Math.max(0, box[0] - 2), // the light on a pixel depends on the paint up to 2 px away
      y0 = Math.max(0, box[1] - 2),
      x1 = Math.min(w, box[2] + 2),
      y1 = Math.min(h, box[3] + 2);
    const heights = this.#smooth(Math.max(0, x0 - 1), Math.max(0, y0 - 1), Math.min(w, x1 + 1), Math.min(h, y1 + 1));
    for (let y = y0; y < y1; y++) {
      const u = y ? -w : 0,
        d = y < h - 1 ? w : 0;
      for (let x = x0, i = y * w + x0; x < x1; x++, i++) {
        const cover = COVER[Math.min(COVER_SIZE, (thick[i] * COVER_SIZE) | 0)],
          {dim, shine} = lightOn((heights[i + (x < w - 1 ? 1 : 0)] - heights[i - (x ? 1 : 0)]) / 2, (heights[i + d] - heights[i + u]) / 2),
          j = i * 3,
          p = i * 4;
        for (let k = 0; k < 3; k++) {
          const q = (DEPTH[Math.min(DEPTH_SIZE, ((ground[k] + (colour[j + k] - ground[k]) * cover) * deep) | 0)] + dim) * scale,
            value = LUT[q > LUT_SIZE ? LUT_SIZE : q > 0 ? q | 0 : 0];
          px[p + k] = value + shine * cover * (SHINE_DARK + SHINE_LIGHT * value);
        }
        px[p + 3] = 255;
      }
    }
    this.ctx.putImageData(this.image, 0, 0, x0, y0, x1 - x0, y1 - y0);
  }
}
