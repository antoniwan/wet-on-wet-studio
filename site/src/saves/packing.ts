import type {Pixels} from '../studio/painting.ts';

/* Lossless packing for paintings that are put away. It takes them from 17 MB to about 10. */

export interface PackedPixels {
  packed: true;
  colour: ArrayBuffer;
  thick: ArrayBuffer;
}
/** What the database holds. */
export type StoredPixels = (Pixels & {packed?: undefined}) | PackedPixels;

const canPack = typeof CompressionStream !== 'undefined';
const pipe = async (data: BlobPart, stream: CompressionStream | DecompressionStream) =>
  new Response(new Blob([data]).stream().pipeThrough(stream)).arrayBuffer();
const close = (data: Float32Array) => pipe(data as Float32Array<ArrayBuffer>, new CompressionStream('gzip')); // the studio never shares its memory

export async function pack({colour, thick}: Pixels): Promise<PackedPixels | null> {
  if (!canPack) return null;
  return {packed: true, colour: await close(colour), thick: await close(thick)};
}
export async function unpack(pixels: StoredPixels): Promise<Pixels> {
  if (!pixels.packed) return pixels;
  const open = async (data: ArrayBuffer) => new Float32Array(await pipe(data, new DecompressionStream('gzip')));
  return {colour: await open(pixels.colour), thick: await open(pixels.thick)};
}
