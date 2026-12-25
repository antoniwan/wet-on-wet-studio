/* Lossless packing for paintings that are put away. It takes them from 17 MB to about 10. */
const canPack = typeof CompressionStream !== 'undefined';
const pipe = async (data, stream) => new Response(new Blob([data]).stream().pipeThrough(stream)).arrayBuffer();

export async function pack({colour, thick}) {
  if (!canPack) return null;
  return {packed: true, colour: await pipe(colour, new CompressionStream('gzip')), thick: await pipe(thick, new CompressionStream('gzip'))};
}
export async function unpack(pixels) {
  if (!pixels.packed) return pixels;
  const open = async data => new Float32Array(await pipe(data, new DecompressionStream('gzip')));
  return {colour: await open(pixels.colour), thick: await open(pixels.thick)};
}
