import type {Mix} from '../data/paints.ts';
import {VARNISHES, type VarnishId} from '../data/varnish.ts';
import {absorb, DEPTH, DEPTH_MAX, DEPTH_SIZE, mix, LUT, LUT_MAX, LUT_SIZE, type Rgb} from './colour.ts';
import {lightOn} from './light.ts';
import {apart, noise, random} from './random.ts';
import {FIXED, moveParts, SLOTS, withPaints, type Slots} from './slots.ts';

const RISE = 1.5, // px that one unit of thickness stands up, for the light
  THREAD = 2.5, // width of a thread of the cloth, px
  DRY_SHINE = 0.45, // highlight on dry paint, as a share of the highlight on wet paint
  SHINE_DARK = 14, // how much a highlight adds, of 255: to black paint, and per unit of value to lighter paint
  SHINE_LIGHT = 0.12;

/** How much of the ground paint hides, by its thickness from 0 to 1. */
const COVER_SIZE = 4096,
  COVER = Float32Array.from({length: COVER_SIZE + 1}, (_, i) => 1 - Math.exp((-i / COVER_SIZE) * 9));

function coverOf(thick: number) {
  const at = (thick * COVER_SIZE) | 0;
  return COVER[at < COVER_SIZE ? at : COVER_SIZE];
}

const DEEP = DEPTH_SIZE / DEPTH_MAX,
  SCALE = LUT_SIZE / LUT_MAX;

/** The screen value, 0 to 255, of absorption `a` in the light that lightOn gives.
    @param haze light scattered by a dull varnish, as a share of white */
function shade(a: number, dim: number, shine: number, haze: number) {
  const deep = (a * DEEP) | 0,
    at = ((DEPTH[deep < DEPTH_SIZE ? deep : DEPTH_SIZE] + dim) * SCALE) | 0,
    value = LUT[at < 0 ? 0 : at < LUT_SIZE ? at : LUT_SIZE],
    lit = (value + haze * (255 - value) + shine * (SHINE_DARK + SHINE_LIGHT * value) + 0.5) | 0;
  return lit < 255 ? lit : 255;
}

/** Paint that has dried. It keeps its colour and height, and no tool moves it or mixes with it. Never changed in place, so
    undo can keep it without a copy. */
export interface DryPaint {
  colour: Uint16Array; // absorption r, g, b, in steps of 1 / DRY_COLOUR
  height: Uint16Array; // thickness, in steps of 1 / DRY_HEIGHT
}
// paintings are saved in these steps, so changing them means converting what is saved
const DRY_COLOUR = 4600,
  DRY_HEIGHT = 16000,
  STEPS = 65535, // the most that fits
  WET = 0.004; // thinner paint than this counts as none

/* How a dry layer takes paint, on the scale of `tooth`: a tool skips what is higher. */
const FILM = 0.28, // a smooth film: a light touch covers it
  FILLS = 7, // how fast paint fills the cloth, by its height
  HOLLOW = 5, // how much harder a hollow between two ridges is to reach, by its depth
  AROUND = 3; // px: a ridge is higher than the mean this far around it

/** x0, y0, x1, y1, in pixels */
export type Box = [number, number, number, number];

const grow = (box: Box | null, x0: number, y0: number, x1: number, y1: number): Box =>
  box ? [Math.min(box[0], x0), Math.min(box[1], y0), Math.max(box[2], x1), Math.max(box[3], y1)] : [x0, y0, x1, y1];

/** The cloth of a canvas. It decides where a dry brush and a knife leave gaps. The same size always has the same cloth, so
    a saved painting looks the same when it is opened again. */
function weaveCloth(width: number, height: number, density: number) {
  const columns = width * density,
    rows = height * density,
    line = (length: number, wave: (at: number) => number) => Float32Array.from({length}, (_, i) => wave(i / density)),
    tooth = new Float32Array(columns * rows), // cloth bumps: a dry canvas skips over them
    breaks = new Float32Array(columns * rows); // where a knife's paint breaks
  const coarse = noise(columns, rows, 5.5 * density),
    fine = noise(columns, rows, 2.6 * density),
    bumpX = line(columns, x => Math.sin(x * 1.57)),
    bumpY = line(rows, y => Math.cos(y * 1.57));
  for (let row = 0, i = 0; row < rows; row++)
    for (let column = 0; column < columns; column++, i++) {
      tooth[i] = 0.5 + 0.25 * bumpX[column] * bumpY[row] + 0.5 * (random() - 0.5);
      breaks[i] = Math.min(1, Math.max(0, (coarse[i] * 0.6 + fine[i] * 0.4 - 0.22) / 0.56));
    }
  // for the light only: how high a thread stands along its width, 0 to 1, and which of two threads is on top
  const thread = line(Math.max(columns, rows), at => Math.abs(Math.sin((at / THREAD) * Math.PI))),
    number = line(Math.max(columns, rows), at => Math.floor(at / THREAD) & 1);
  return {width, height, columns, rows, tooth, breaks, thread, number};
}
type Cloth = ReturnType<typeof weaveCloth>;
const CLOTH_SEED = 7;

/* Wet paint on something flat: the canvas or the palette. Every pixel holds a colour and a thickness. */
export class Surface {
  width!: number; // px
  height!: number;
  readonly density: number; // pixels per px, across and down: the arrays below hold pixels
  columns!: number; // pixels
  rows!: number;
  readonly element: HTMLCanvasElement;
  readonly ctx: CanvasRenderingContext2D;
  readonly weave: number;
  #dry: DryPaint | null = null;
  #varnish: VarnishId | null = null;
  colour!: Float32Array; // absorption r, g, b
  medium: Float32Array | null = null; // share of clear medium in the paint, 0 to 1. Null while there is none on the canvas
  thick!: Float32Array;
  tooth!: Float32Array;
  breaks!: Float32Array;
  #cloth!: Cloth;
  protected image!: ImageData;
  #heights?: Float32Array; // working space for the light
  #pixels?: Uint32Array; // the picture, one number per pixel
  ground!: Rgb; // colour under the paint, as absorption: set it with setGround
  grab = 1; // how eagerly a brush loads from here
  parts: Float32Array | null = null; // what each pixel's paint is mixed from, if recorded: see recordParts
  slots = FIXED; // the paints that the shares in `parts` stand for: see slots.ts
  dirty: Box | null = null; // box to redraw
  span: Box | null = null; // box painted since the owner last cleared it

  /** @param weave how strongly the cloth shows through, about 0 to .05 */
  constructor(element: HTMLCanvasElement, width: number, height: number, groundHex: string, weave: number, density = 1) {
    this.density = density;
    this.element = element;
    this.ctx = element.getContext('2d')!;
    this.weave = weave;
    this.#stretch(width, height);
    this.setGround(groundHex);
    this.clear();
  }

  /** Another size, with no paint on it. Not for a surface that records parts. */
  resize(width: number, height: number) {
    if (width === this.width && height === this.height) return;
    this.#stretch(width, height);
    this.span = null;
    this.clear();
  }
  #stretch(width: number, height: number) {
    const {columns, rows, tooth, breaks} = (this.#cloth = apart(CLOTH_SEED, () => weaveCloth(width, height, this.density)));
    this.width = width;
    this.height = height;
    this.columns = this.element.width = columns;
    this.rows = this.element.height = rows;
    this.image = this.ctx.createImageData(columns, rows);
    this.colour = new Float32Array(columns * rows * 3);
    this.thick = new Float32Array(columns * rows);
    this.#heights = this.#pixels = undefined;
    this.tooth = tooth;
    this.breaks = breaks;
    this.medium = null;
    this.#dry = null;
  }

  /** Starts recording what the paint is mixed from: SLOTS shares for every pixel. */
  recordParts() {
    return (this.parts = new Float32Array(this.columns * this.rows * SLOTS));
  }
  /** Makes room in the record for these paints. */
  admit(keys: Slots) {
    const {parts, slots, thick} = this;
    if (!parts) return;
    this.slots = withPaints(slots, keys, () => {
      const held = new Float32Array(SLOTS);
      for (let p = 0; p < thick.length; p++) if (thick[p] > 0) for (let k = 0; k < SLOTS; k++) held[k] += parts[p * SLOTS + k] * thick[p];
      return held;
    });
    const moved = moveParts({parts, slots}, this.slots);
    if (moved !== parts) parts.set(moved);
  }

  addMedium() {
    return (this.medium ??= new Float32Array(this.thick.length));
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

  /** Removes all paint, also dry paint. */
  clear() {
    this.dry = null;
    this.varnish = null;
    this.thick.fill(0);
    this.parts?.fill(0);
    this.slots = FIXED;
    this.medium = null;
    this.#flood(this.ground);
    this.redrawAll();
  }

  /** The dry paint under the wet paint, or null. */
  get dry() {
    return this.#dry;
  }
  set dry(dry: DryPaint | null) {
    if (dry === this.#dry) return;
    this.#dry = dry;
    this.tooth = dry ? this.#toothOf(dry) : this.#cloth.tooth;
    this.redrawAll();
  }

  /** The varnish over the painting, or null. Only for a dry painting, and any new paint takes it off. */
  get varnish() {
    return this.#varnish;
  }
  set varnish(varnish: VarnishId | null) {
    if (varnish === this.#varnish) return;
    this.#varnish = varnish;
    this.redrawAll();
  }

  /** Is there any wet paint? */
  get wet() {
    return this.thick.some(v => v > WET);
  }

  /** Dries all paint. The picture stays the same, except that dry paint shines less. */
  dryOut() {
    const {colour, height} = this.flat();
    const dry: DryPaint = {colour: new Uint16Array(colour.length), height: new Uint16Array(height.length)};
    for (let i = 0; i < colour.length; i++) dry.colour[i] = Math.min(STEPS, colour[i] * DRY_COLOUR + 0.5);
    for (let i = 0; i < height.length; i++) dry.height[i] = Math.min(STEPS, height[i] * DRY_HEIGHT + 0.5);
    this.colour.set(colour);
    this.thick.fill(0);
    this.medium = null;
    this.dry = dry;
  }

  /** The colour that shows at every pixel, as absorption, and the height of all paint there, wet and dry. */
  flat() {
    const {dry, ground, colour: wet, thick: film, medium} = this,
      colour = new Float32Array(wet.length),
      height = new Float32Array(film.length);
    for (let i = 0, j = 0; i < height.length; i++) {
      const thick = film[i],
        cover = coverOf(thick),
        through = medium ? cover * medium[i] : 0;
      for (let k = 0; k < 3; k++, j++) {
        const under = dry ? dry.colour[j] / DRY_COLOUR : ground[k];
        colour[j] = under + (wet[j] - under) * cover + under * through;
      }
      height[i] = thick + (dry ? dry.height[i] / DRY_HEIGHT : 0);
    }
    return {colour, height};
  }

  /** Dry paint fills the cloth, and its own ridges catch paint before its hollows do. */
  #toothOf({height}: DryPaint) {
    const {columns: w, rows: h} = this,
      {tooth: cloth} = this.#cloth,
      far = Math.round(AROUND * this.density),
      size = 2 * far + 1,
      across = new Float32Array(w * h), // mean of each row, then of each column
      out = new Float32Array(w * h),
      clamp = (v: number, most: number) => (v < 0 ? 0 : v > most ? most : v);
    for (let y = 0; y < h; y++) {
      const row = y * w;
      let sum = 0;
      for (let x = -far; x <= far; x++) sum += height[row + clamp(x, w - 1)];
      for (let x = 0; x < w; x++) {
        across[row + x] = sum / size;
        sum += height[row + clamp(x + far + 1, w - 1)] - height[row + clamp(x - far, w - 1)];
      }
    }
    const sums = new Float64Array(w);
    for (let y = -far; y <= far; y++) for (let x = 0, row = clamp(y, h - 1) * w; x < w; x++) sums[x] += across[row + x];
    for (let y = 0; y < h; y++) {
      const row = y * w,
        next = clamp(y + far + 1, h - 1) * w,
        last = clamp(y - far, h - 1) * w;
      for (let x = 0; x < w; x++) {
        const i = row + x,
          own = height[i] / DRY_HEIGHT,
          hollow = sums[x] / size / DRY_HEIGHT - own;
        out[i] = FILM + (cloth[i] - FILM) * Math.exp(-own * FILLS) + hollow * HOLLOW;
        sums[x] += across[next + x] - across[last + x];
      }
    }
    return out;
  }

  #flood([red, green, blue]: Rgb) {
    const {colour} = this;
    for (let i = 0; i < colour.length; i += 3) {
      colour[i] = red;
      colour[i + 1] = green;
      colour[i + 2] = blue;
    }
  }

  /** Covers everything with one even, wet film. */
  coat(parts: Mix, thickness: number) {
    const c = mix(parts);
    for (let i = 0; i < this.thick.length; i++) this.thick[i] = thickness * (0.92 + 0.16 * this.breaks[i]);
    this.#flood(c);
    this.redrawAll();
  }

  redrawAll() {
    this.redraw([0, 0, this.columns, this.rows]);
  }

  /** Notes that a box of pixels must be drawn again. */
  redraw(box: Box) {
    this.dirty = grow(this.dirty, ...box);
  }

  /** Notes that a box of paint changed, given in px. */
  mark(x0: number, y0: number, x1: number, y1: number) {
    const {density} = this;
    x0 = Math.max(0, (x0 * density) | 0);
    y0 = Math.max(0, (y0 * density) | 0);
    x1 = Math.min(this.columns, Math.ceil(x1 * density));
    y1 = Math.min(this.rows, Math.ceil(y1 * density));
    if (x1 <= x0 || y1 <= y0) return;
    this.varnish = null;
    this.redraw([x0, y0, x1, y1]);
    this.span = grow(this.span, x0, y0, x1, y1);
  }

  /** Height of the paint in px, with the cloth under it, averaged with its neighbours: single bristle marks would
      look like spikes. */
  #smooth(x0: number, y0: number, x1: number, y1: number) {
    const {columns: w, rows: h, thick, weave} = this,
      {thread, number} = this.#cloth,
      dry = this.#dry?.height,
      heights = (this.#heights ??= new Float32Array(w * h)),
      rise = RISE * this.density;
    for (let y = y0; y < y1; y++) {
      const u = y ? -w : 0,
        d = y < h - 1 ? w : 0;
      // the sum of the pixel above, twice this one and the one below, for the column to the left, this one and the next
      const column = (i: number) => {
          const wet = thick[i + u] + 2 * thick[i] + thick[i + d];
          return dry ? wet + (dry[i + u] + 2 * dry[i] + dry[i + d]) / DRY_HEIGHT : wet;
        },
        start = y * w;
      let here = column(start + x0),
        left = x0 ? column(start + x0 - 1) : here;
      for (let x = x0, i = start + x0; x < x1; x++, i++) {
        const right = x < w - 1 ? column(i + 1) : here,
          mean = (left + 2 * here + right) / 16;
        heights[i] = rise * (mean + ((number[x] === number[y] ? thread[y] : thread[x]) * weave) / (1 + 6 * mean));
        left = here;
        here = right;
      }
    }
    return heights;
  }

  /** Draws the changed box, lit from the top left so that thick paint shows ridges. */
  render() {
    const box = this.dirty;
    if (!box) return;
    this.dirty = null;
    const {columns: w, rows: h, colour, thick, medium, ground} = this,
      px = (this.#pixels ??= new Uint32Array(this.image.data.buffer)),
      dry = this.#dry,
      varnish = this.#varnish && VARNISHES[this.#varnish],
      deepen = varnish ? varnish.deepen : 1,
      haze = varnish ? varnish.haze : 0;
    let [ground0, ground1, ground2] = ground;
    const x0 = Math.max(0, box[0] - 2), // the light on a pixel depends on the paint up to 2 px away
      y0 = Math.max(0, box[1] - 2),
      x1 = Math.min(w, box[2] + 2),
      y1 = Math.min(h, box[3] + 2);
    const heights = this.#smooth(Math.max(0, x0 - 1), Math.max(0, y0 - 1), Math.min(w, x1 + 1), Math.min(h, y1 + 1));
    for (let y = y0; y < y1; y++) {
      const u = y ? -w : 0,
        d = y < h - 1 ? w : 0;
      for (let x = x0, i = y * w + x0; x < x1; x++, i++) {
        const cover = coverOf(thick[i]),
          {dim, shine} = lightOn((heights[i + (x < w - 1 ? 1 : 0)] - heights[i - (x ? 1 : 0)]) / 2, (heights[i + d] - heights[i + u]) / 2),
          j = i * 3;
        let glossy = cover;
        if (dry) {
          ground0 = dry.colour[j] / DRY_COLOUR;
          ground1 = dry.colour[j + 1] / DRY_COLOUR;
          ground2 = dry.colour[j + 2] / DRY_COLOUR;
          glossy += (1 - cover) * coverOf(dry.height[i] / DRY_HEIGHT) * DRY_SHINE;
        }
        if (varnish) glossy = varnish.shine;
        // clear medium hides nothing: the pigment in it is added to what is below, as in a glaze
        const through = medium ? cover * medium[i] : 0,
          bright = shine * glossy,
          red = shade((ground0 + (colour[j] - ground0) * cover + ground0 * through) * deepen, dim, bright, haze),
          green = shade((ground1 + (colour[j + 1] - ground1) * cover + ground1 * through) * deepen, dim, bright, haze),
          blue = shade((ground2 + (colour[j + 2] - ground2) * cover + ground2 * through) * deepen, dim, bright, haze);
        px[i] = 0xff000000 | (blue << 16) | (green << 8) | red; // the bytes red, green, blue, opaque
      }
    }
    this.ctx.putImageData(this.image, 0, 0, x0, y0, x1 - x0, y1 - y0);
  }
}
