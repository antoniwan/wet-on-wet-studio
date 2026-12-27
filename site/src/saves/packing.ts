import {CANVAS, type Size} from '../data/canvas.ts';
import {enlarge, fromAbsorbance} from '../engine/index.ts';
import type {Pixels, UndoStep} from '../studio/painting.ts';
import type {PaletteState} from '../studio/palette.ts';

/* How paint is stored. Each value takes two bytes, which is finer than the eye can see. Packing is lossless and is for
   paintings that are put away. */

const COLOUR_STEPS = 4600, // per unit of absorption, which is below 14
  THICK_STEPS = 16000, // per unit of thickness, which is below 4
  PILE_STEPS = 5000, // the same on the palette, where it is below 13
  PART_STEPS = 255; // per whole mix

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
function plain(values: Uint16Array | Uint8Array, perUnit: number) {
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

/** An undo step without the brush, stored like a painting but at the size of the stroke. */
type StepPixels = Omit<UndoStep, 'held' | 'key' | 'dry'>;
export type StoredStep = Omit<StepPixels, keyof Pixels> & {colour: Uint16Array; thick: Uint16Array};

export const stepPixels = ({x0, y0, w, h, ground, colour, thick}: StepPixels): StoredStep => ({
  ...{x0, y0, w, h, ground},
  colour: steps(colour, COLOUR_STEPS),
  thick: steps(thick, THICK_STEPS),
});
export const plainPixels = ({colour, thick, ...place}: StoredStep): StepPixels => ({
  ...place,
  colour: plain(colour, COLOUR_STEPS),
  thick: plain(thick, THICK_STEPS),
});

export interface StoredPalette {
  colour: Uint16Array;
  thick: Uint16Array;
  parts: Uint8Array;
}
function shares(parts: Float32Array) {
  const out = new Uint8Array(parts.length); // a loop, because Uint8Array.from is ten times slower
  for (let i = 0; i < parts.length; i++) out[i] = parts[i] * PART_STEPS + 0.5;
  return out;
}
export const packPalette = ({colour, thick, parts}: PaletteState): StoredPalette => ({
  colour: steps(colour, COLOUR_STEPS),
  thick: steps(thick, PILE_STEPS),
  parts: shares(parts),
});
export const unpackPalette = ({colour, thick, parts}: StoredPalette): PaletteState => ({
  colour: plain(colour, COLOUR_STEPS),
  thick: plain(thick, PILE_STEPS),
  parts: plain(parts, PART_STEPS),
});
