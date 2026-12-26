import {CANVAS, type Size} from '../data/canvas.ts';
import {enlarge, fromAbsorbance} from '../engine/index.ts';
import type {Pixels} from '../studio/painting.ts';

/* How paint is stored. Each value takes two bytes, which is finer than the eye can see. Packing is lossless and is for
   paintings that are put away. */

const COLOUR_STEPS = 4600, // per unit of absorption, which is below 14
  THICK_STEPS = 16000; // per unit of thickness, which is below 4

/** How the colour is stored. Paintings without it hold absorbance as plain numbers, one pixel per px. */
const FORMAT = 'absorption';

interface Format {
  format?: typeof FORMAT;
  /** pixels per px. If it is missing, there is one and the values are plain numbers */
  density?: number;
}
interface Loose extends Format {
  packed?: undefined;
  colour: Float32Array | Uint16Array;
  thick: Float32Array | Uint16Array;
}
export interface PackedPixels extends Format {
  packed: true;
  colour: ArrayBuffer;
  thick: ArrayBuffer;
}
/** What the database holds. */
export type StoredPixels = Loose | PackedPixels;

function steps(values: Float32Array, perUnit: number) {
  const out = new Uint16Array(values.length);
  for (let i = 0; i < values.length; i++) {
    const v = values[i] * perUnit + 0.5;
    out[i] = v < 65535 ? v : 65535;
  }
  return out;
}
function plain(values: Uint16Array, perUnit: number) {
  const out = new Float32Array(values.length);
  for (let i = 0; i < values.length; i++) out[i] = values[i] / perUnit;
  return out;
}

export const toStore = ({colour, thick}: Pixels): Loose => ({
  colour: steps(colour, COLOUR_STEPS),
  thick: steps(thick, THICK_STEPS),
  format: FORMAT,
  density: CANVAS.density,
});

const canPack = typeof CompressionStream !== 'undefined';
const pipe = async (data: BlobPart, stream: CompressionStream | DecompressionStream) =>
  new Response(new Blob([data]).stream().pipeThrough(stream)).arrayBuffer();
const close = (data: Loose['colour']) => pipe(data as Uint16Array<ArrayBuffer>, new CompressionStream('gzip')); // the studio never shares its memory
const open = (data: ArrayBuffer) => pipe(data, new DecompressionStream('gzip'));

export async function pack({colour, thick, format, density}: Loose): Promise<PackedPixels | null> {
  if (!canPack) return null;
  return {packed: true, colour: await close(colour), thick: await close(thick), format, density};
}

/** The paint as the canvas needs it, or null if it does not have the size of the painting. */
export async function unpack(stored: StoredPixels, size: Size): Promise<Pixels | null> {
  const {format, density = 1} = stored,
    Values = stored.density ? Uint16Array : Float32Array,
    read = async (data: ArrayBuffer | Float32Array | Uint16Array) => (data instanceof ArrayBuffer ? new Values(await open(data)) : data),
    [colour, thick] = [await read(stored.colour), await read(stored.thick)];
  if (thick?.length !== size.width * size.height * density ** 2 || colour?.length !== thick.length * 3) return null;
  let pixels: Pixels = {
    colour: colour instanceof Uint16Array ? plain(colour, COLOUR_STEPS) : format ? colour : colour.map(fromAbsorbance),
    thick: thick instanceof Uint16Array ? plain(thick, THICK_STEPS) : thick,
  };
  if (density !== CANVAS.density) pixels = enlarge(pixels, size.width * density, CANVAS.density / density);
  return pixels;
}
