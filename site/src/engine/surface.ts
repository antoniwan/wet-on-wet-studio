import type {Mix} from '../data/paints.ts';
import {absorb, mix, LUT, LUT_MAX, LUT_SIZE, PARTS, type Rgb} from './colour.ts';
import {apart, noise, random} from './random.ts';

/** x0, y0, x1, y1 */
export type Box = [number, number, number, number];

const grow = (box: Box | null, x0: number, y0: number, x1: number, y1: number): Box =>
  box ? [Math.min(box[0], x0), Math.min(box[1], y0), Math.max(box[2], x1), Math.max(box[3], y1)] : [x0, y0, x1, y1];

/** The cloth of a canvas. It decides where a dry brush and a knife leave gaps. */
function weaveCloth(width: number, height: number) {
  const tooth = new Float32Array(width * height), // cloth bumps: a dry canvas skips over them
    breaks = new Float32Array(width * height); // where a knife's paint breaks
  const coarse = noise(width, height, 5.5),
    fine = noise(width, height, 2.6);
  for (let y = 0, i = 0; y < height; y++)
    for (let x = 0; x < width; x++, i++) {
      tooth[i] = 0.5 + 0.25 * Math.sin(x * 1.57) * Math.cos(y * 1.57) + 0.5 * (random() - 0.5);
      breaks[i] = Math.min(1, Math.max(0, (coarse[i] * 0.6 + fine[i] * 0.4 - 0.22) / 0.56));
    }
  return {width, height, tooth, breaks};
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
  colour!: Float32Array; // absorbance r, g, b
  thick!: Float32Array;
  tooth!: Float32Array;
  breaks!: Float32Array;
  #firstCloth: Cloth;
  protected image!: ImageData;
  ground!: Rgb; // colour under the paint, as absorbance: set it with setGround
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
  #stretch({width, height, tooth, breaks}: Cloth) {
    this.width = this.element.width = width;
    this.height = this.element.height = height;
    this.image = this.ctx.createImageData(width, height);
    this.colour = new Float32Array(width * height * 3);
    this.thick = new Float32Array(width * height);
    this.tooth = tooth;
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

  /** Draws the changed box, lit from the top left so that thick paint shows ridges. */
  render() {
    const box = this.dirty;
    if (!box) return;
    this.dirty = null;
    const {width: w, height: h, colour, thick, tooth, weave, ground} = this,
      px = this.image.data,
      scale = LUT_SIZE / LUT_MAX;
    const x0 = Math.max(0, box[0] - 1),
      y0 = Math.max(0, box[1] - 1),
      x1 = Math.min(w, box[2] + 1),
      y1 = Math.min(h, box[3] + 1);
    for (let y = y0; y < y1; y++)
      for (let x = x0, i = y * w + x0; x < x1; x++, i++) {
        const th = thick[i],
          cover = 1 - Math.exp(-th * 9),
          j = i * 3,
          p = i * 4;
        const left = x > 0 ? thick[i - 1] : th,
          right = x < w - 1 ? thick[i + 1] : th,
          up = y > 0 ? thick[i - w] : th,
          down = y < h - 1 ? thick[i + w] : th;
        let slope = (right - left) * 0.55 + (down - up) * 0.75;
        slope = slope > 0.3 ? 0.3 : slope < -0.22 ? -0.22 : slope;
        const light = 1 + slope * 0.46 + ((tooth[i] - 0.5) * weave) / (1 + th * 2.5),
          shine = slope > 0.1 ? (slope - 0.1) * 45 : 0;
        for (let k = 0; k < 3; k++) {
          const q = (ground[k] + (colour[j + k] - ground[k]) * cover) * scale;
          px[p + k] = LUT[q > LUT_SIZE ? LUT_SIZE : q | 0] * light + shine;
        }
        px[p + 3] = 255;
      }
    this.ctx.putImageData(this.image, 0, 0, x0, y0, x1 - x0, y1 - y0);
  }
}
