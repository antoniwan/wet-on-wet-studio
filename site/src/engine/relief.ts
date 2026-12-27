import {DEPTH, DEPTH_MAX, DEPTH_SIZE, inBulk, LUT, LUT_MAX, LUT_SIZE, type Rgb} from './colour.ts';
import type {Board} from './board.ts';
import {Surface} from './surface.ts';

const RISE = 5, // px that one unit of thickness stands up in the picture
  FALL = 0.16, // how fast a shadow drops, in thickness per px: smaller makes longer shadows
  TALLEST = 9, // thickness beyond this is drawn as if it were this
  SHADE = 0.42; // how much light a full shadow takes away

/* A surface seen at an angle from the front, so that thick paint stands up and casts a shadow to the right. The paint
   itself is the same as on any Surface: only the picture differs. A Board can draw the picture instead: `solid`
   chooses between the two, at any time. */
export class ReliefSurface extends Surface {
  board: Board | null = null; // null where 3D is not possible
  #solid = false;
  #rows?: Float32Array; // which row of paint each pixel shows
  #shadow?: Float32Array; // height that the shadow reaches above the palette
  #tall?: Float32Array; // smoothed heights

  /** The board, while it draws the picture. */
  get shownBoard() {
    return this.#solid ? this.board : null;
  }
  /** Whether the picture is in 3D. Without a board it never is. */
  get solid() {
    return !!this.shownBoard;
  }
  set solid(on: boolean) {
    this.#solid = on;
    this.redrawAll(); // the other picture is out of date
  }

  /** The colour that the paint of a pixel shows, with its mediums, written into `out`. */
  shownAt(i: number, out: Rgb) {
    const {colour, parts} = this;
    if (parts) inBulk(colour, parts, i, out);
    else for (let k = 0; k < 3; k++) out[k] = colour[i * 3 + k];
  }

  override get picture() {
    return this.shownBoard ?? super.picture;
  }

  override render() {
    if (this.shownBoard) {
      this.shownBoard.render();
      return;
    }
    const box = this.dirty;
    if (!box) return;
    this.dirty = null;
    const {width: w, height: h, thick, tooth, weave, ground} = this,
      px = this.image.data,
      shown: Rgb = [0, 0, 0],
      deep = DEPTH_SIZE / DEPTH_MAX,
      scale = LUT_SIZE / LUT_MAX,
      far = Math.ceil(TALLEST / FALL),
      rise = Math.ceil(TALLEST * RISE);
    const rows = (this.#rows ??= Float32Array.from({length: w * h}, (_, i) => (i / w) | 0)),
      shadow = (this.#shadow ??= new Float32Array(w * h)),
      tall = (this.#tall ??= new Float32Array(w * h));

    // a change moves the picture above it, and shadows to the right of it and below
    const x0 = Math.max(0, box[0] - 2),
      x1 = Math.min(w, box[2] + far),
      y0 = Math.max(0, box[1] - rise - 1),
      y1 = Math.min(h, box[3] + (far >> 1)),
      last = Math.min(h, y1 + rise);

    // heights are averaged with their neighbours, because single bristle marks would look like spikes
    for (let y = y0; y < last; y++)
      for (let x = x0, i = y * w + x0; x < x1; x++, i++) {
        const l = x ? -1 : 0,
          r = x < w - 1 ? 1 : 0,
          u = y ? -w : 0,
          d = y < h - 1 ? w : 0;
        const sides = thick[i + l] + thick[i + r] + thick[i + u] + thick[i + d],
          corners = thick[i + l + u] + thick[i + r + u] + thick[i + l + d] + thick[i + r + d];
        tall[i] = Math.min(TALLEST, (thick[i] * 4 + sides * 2 + corners) / 16);
        const above = x ? (shadow[i - 1] + (y ? shadow[i - 1 - w] : 0)) / 2 - FALL : 0;
        shadow[i] = Math.max(above, tall[i]);
      }

    for (let x = x0; x < x1; x++) {
      let previous = y0 - 1;
      for (let y = y0; y < last; y++) {
        const i = y * w + x,
          th = tall[i],
          at = y - th * RISE,
          from = Math.max(y0, Math.floor(previous) + 1),
          to = Math.min(y1 - 1, Math.floor(at));
        previous = at;
        if (to < from) continue; // hidden behind the paint in front of it
        const left = x > x0 ? tall[i - 1] : th,
          right = x < x1 - 1 ? tall[i + 1] : th,
          up = y > y0 ? tall[i - w] : th,
          down = y < last - 1 ? tall[i + w] : th;
        const slope = Math.max(-1.2, Math.min(1.2, (right - left) * 0.8 + (up - down) * -0.35)),
          shade = Math.min(1, Math.max(0, shadow[i] - th) * 1.6) * SHADE,
          light = (1 + slope * 0.3 + ((tooth[i] - 0.5) * weave) / (1 + th * 2.5)) * (1 - shade),
          shine = slope > 0.25 && !shade ? (slope - 0.25) * 34 : 0,
          cover = 1 - Math.exp(-thick[i] * 9);
        this.shownAt(i, shown);
        const rgb = [0, 0, 0];
        for (let k = 0; k < 3; k++) {
          const q = DEPTH[Math.min(DEPTH_SIZE, ((ground[k] + (shown[k] - ground[k]) * cover) * deep) | 0)] * scale;
          rgb[k] = LUT[q > LUT_SIZE ? LUT_SIZE : q | 0] * light + shine;
        }
        for (let row = from; row <= to; row++) {
          const p = (row * w + x) * 4;
          px[p] = rgb[0];
          px[p + 1] = rgb[1];
          px[p + 2] = rgb[2];
          px[p + 3] = 255;
          rows[row * w + x] = y;
        }
      }
    }
    this.ctx.putImageData(this.image, 0, 0, x0, y0, x1 - x0, y1 - y0);
  }

  /** The paint that shows at a point of the picture, so that the brush meets what it appears to touch. */
  override locate(x: number, y: number): [number, number] {
    if (this.shownBoard) return this.shownBoard.locate(x, y);
    const column = Math.max(0, Math.min(this.width - 1, Math.round(x))),
      row = Math.max(0, Math.min(this.height - 1, Math.round(y)));
    return [x, this.#rows ? y + this.#rows[row * this.width + column] - row : y];
  }

  override lean(x: number, y: number) {
    return this.shownBoard?.lean(x, y) ?? super.lean(x, y);
  }
}
