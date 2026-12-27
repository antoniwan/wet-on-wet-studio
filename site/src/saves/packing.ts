import {CANVAS, type Size} from '../data/canvas.ts';
import type {PaintKey} from '../data/paints.ts';
import {PALETTE} from '../data/palette.ts';
import {VARNISHES, type VarnishId} from '../data/varnish.ts';
import {enlarge, fromAbsorbance, readMixes, type DryPaint, type Slots} from '../engine/index.ts';
import type {Pixels, UndoStep} from '../studio/painting.ts';
import type {PaletteState} from '../studio/palette.ts';

/* How paint is stored. Each value takes two bytes, which is finer than the eye can see. Packing is lossless and is for
   paintings that are put away. */

const COLOUR_STEPS = 4600, // per unit of absorption, which is below 14
  THICK_STEPS = 16000, // per unit of thickness, which is below 4
  PILE_STEPS = 5000, // the same on the palette, where it is below 13
  MEDIUM_STEPS = 65535, // per whole mix, on the canvas
  PART_STEPS = 255; // the same on the palette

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
  medium?: Uint16Array;
}
export interface PackedPixels extends Format {
  packed: true;
  colour: ArrayBuffer;
  thick: ArrayBuffer;
  medium?: ArrayBuffer;
}
type Wet = Loose | PackedPixels;
/** What the database holds. If there is dry paint or clear medium, the wet paint is one level down, where versions that do
    not know them (before 2.0.0 and before 3.0.0) do not look: they say that they cannot read the painting, instead of
    opening it wrongly and saving it like that.
    `packed` is always true here, because those versions pack whatever has none, and would write over the paint. */
export type StoredPixels = Wet | {packed: true; onDry: Wet} | {packed: true; glazed: Wet; hasDry: boolean};

const wetOf = (stored: StoredPixels) => ('glazed' in stored ? stored.glazed : 'onDry' in stored ? stored.onDry : stored);

/** Dry paint is stored beside the wet paint, because it changes seldom. */
export interface StoredDry {
  packed?: boolean;
  colour: Uint16Array | ArrayBuffer;
  height: Uint16Array | ArrayBuffer;
}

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

export function toStore({colour, thick, medium, dry}: Pixels): StoredPixels {
  const wet: Loose = {colour: steps(colour, COLOUR_STEPS), thick: steps(thick, THICK_STEPS), format: FORMAT, density: CANVAS.density};
  if (medium?.some(v => v > 0)) return {packed: true, glazed: {...wet, medium: steps(medium, MEDIUM_STEPS)}, hasDry: !!dry};
  return dry ? {packed: true, onDry: wet} : wet;
}

const canPack = typeof CompressionStream !== 'undefined';
const pipe = async (data: BlobPart, stream: CompressionStream | DecompressionStream) =>
  new Response(new Blob([data]).stream().pipeThrough(stream)).arrayBuffer();
const close = (data: Loose['colour'] | ArrayBuffer) => pipe(data as Uint16Array<ArrayBuffer>, new CompressionStream('gzip')); // the studio never shares its memory
const open = (data: ArrayBuffer) => pipe(data, new DecompressionStream('gzip'));

/** Null if there is nothing to pack, or if the browser cannot. */
export async function pack(stored: StoredPixels): Promise<StoredPixels | null> {
  const wet = wetOf(stored);
  if (!canPack || wet.packed) return null;
  const {colour, thick, medium, format, density} = wet,
    packed: PackedPixels = {packed: true, colour: await close(colour), thick: await close(thick), format, density};
  if ('glazed' in stored) return {...stored, glazed: {...packed, medium: await close(medium!)}};
  return wet === stored ? packed : {packed: true, onDry: packed};
}
export async function packDry({packed, colour, height}: StoredDry): Promise<StoredDry | null> {
  return !canPack || packed ? null : {packed: true, colour: await close(colour), height: await close(height)};
}

/** The paint as the canvas needs it, or null if a part is missing or does not have the size of the painting. */
export async function unpack(stored: StoredPixels, size: Size, storedDry?: StoredDry): Promise<Pixels | null> {
  const wet = wetOf(stored);
  if (!('onDry' in stored || ('glazed' in stored && stored.hasDry))) return unpackWet(wet, size, null);
  const dry = storedDry && (await unpackDry(storedDry)),
    pixels = size.width * size.height * CANVAS.density ** 2;
  return dry && dry.height.length === pixels && dry.colour.length === pixels * 3 ? unpackWet(wet, size, dry) : null;
}

async function unpackDry({colour, height}: StoredDry): Promise<DryPaint> {
  const read = async (data: Uint16Array | ArrayBuffer) => (data instanceof ArrayBuffer ? new Uint16Array(await open(data)) : data);
  return {colour: await read(colour), height: await read(height)};
}

async function unpackWet(stored: Wet, size: Size, dry: DryPaint | null): Promise<Pixels | null> {
  const {format, density = 1} = stored,
    Values = stored.density ? Uint16Array : Float32Array,
    read = async (data: ArrayBuffer | Float32Array | Uint16Array) => (data instanceof ArrayBuffer ? new Values(await open(data)) : data),
    [colour, thick] = [await read(stored.colour), await read(stored.thick)],
    medium = stored.medium ? await read(stored.medium) : null;
  if (thick?.length !== size.width * size.height * density ** 2 || colour?.length !== thick.length * 3) return null;
  if (medium && medium.length !== thick.length) return null;
  const pixels = {
    colour: colour instanceof Uint16Array ? plain(colour, COLOUR_STEPS) : format ? colour : colour.map(fromAbsorbance),
    thick: thick instanceof Uint16Array ? plain(thick, THICK_STEPS) : thick,
  };
  return {
    ...(density === CANVAS.density ? pixels : enlarge(pixels, size.width * density, CANVAS.density / density)),
    medium: medium instanceof Uint16Array ? plain(medium, MEDIUM_STEPS) : null, // paintings of another density are older than it
    dry,
  };
}

/** A newer version may have stored a varnish that this one does not have. */
export const knownVarnish = (id: VarnishId | null = null) => (id && id in VARNISHES ? id : null);

/** An undo step without the brush, stored like a painting but at the size of the stroke. */
type StepPixels = Omit<UndoStep, 'held' | 'key' | 'dry'>;
export type StoredStep = Omit<StepPixels, 'colour' | 'thick' | 'medium' | 'varnish'> & {
  colour: Uint16Array;
  thick: Uint16Array;
  medium?: Uint16Array | null; // missing on steps from before version 3.0.0
  varnish?: VarnishId | null; // and this before 3.2.0
};

export const stepPixels = ({x0, y0, w, h, ground, varnish, colour, thick, medium}: StepPixels): StoredStep => ({
  ...{x0, y0, w, h, ground, varnish},
  colour: steps(colour, COLOUR_STEPS),
  thick: steps(thick, THICK_STEPS),
  medium: medium && steps(medium, MEDIUM_STEPS),
});
export const plainPixels = ({colour, thick, medium, varnish = null, ...place}: StoredStep): StepPixels => ({
  ...place,
  varnish: knownVarnish(varnish),
  colour: plain(colour, COLOUR_STEPS),
  thick: plain(thick, THICK_STEPS),
  medium: medium ? plain(medium, MEDIUM_STEPS) : null,
});

export interface StoredPalette {
  colour: Uint16Array;
  thick: Uint16Array;
  /** the shares of each mix. Versions before 3.12.0 cannot read them. They look for `parts`, do not find it, and begin with
      a new palette */
  mixes?: Uint8Array;
  slots?: Slots; // the paints that the shares in `mixes` stand for
  /** the shares, as those versions stored them */
  parts?: Uint8Array;
  paints?: readonly PaintKey[]; // missing before version 3.6.0
}
function shares(parts: Float32Array) {
  const out = new Uint8Array(parts.length); // a loop, because Uint8Array.from is ten times slower
  for (let i = 0; i < parts.length; i++) out[i] = parts[i] * PART_STEPS + 0.5;
  return out;
}
export const packPalette = ({colour, thick, parts, slots, paints}: PaletteState): StoredPalette => ({
  colour: steps(colour, COLOUR_STEPS),
  thick: steps(thick, PILE_STEPS),
  mixes: shares(parts),
  slots,
  paints,
});
export const unpackPalette = ({colour, thick, parts, mixes = parts, slots, paints = PALETTE.standard}: StoredPalette): PaletteState => ({
  colour: plain(colour, COLOUR_STEPS),
  thick: plain(thick, PILE_STEPS),
  ...readMixes(plain(mixes!, PART_STEPS), thick.length, slots),
  paints,
});
