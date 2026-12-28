import {IMPASTO, LIQUID, MEDIUM, PAINTS, type Mix, type MixKey} from '../data/paints.ts';
import {keysOf} from '../typed.ts';

/* What paint is mixed from. There are far more paints in the library than are ever in one mix, so a mix does not have a number
   for each of them. It has SLOTS numbers, the shares of its paint, and a list that says which paint each slot stands for.
   Every brush, and every surface that records its mixes, has its own list. A list is never changed: when another paint comes in,
   it is replaced by a longer one. */

/** Paint lifted from the canvas, whose own mix is not recorded. */
export const CANVAS_KEY = 'canvas';
export type PartKey = MixKey | typeof CANVAS_KEY;
export type Slots = readonly PartKey[];

/** Shares stored for each mix: room for all that is set out on the palette, and for a few paints left from before. */
export const SLOTS = 24;
/** The first slots are the same in every list, because the canvas needs them and has no list. */
export const FIXED: Slots = [CANVAS_KEY, LIQUID, MEDIUM, IMPASTO];
export const CANVAS_PART = FIXED.indexOf(CANVAS_KEY);
export const LIQUID_PART = FIXED.indexOf(LIQUID);
export const MEDIUM_PART = FIXED.indexOf(MEDIUM);
export const IMPASTO_PART = FIXED.indexOf(IMPASTO);

/** The list of every mix that was stored before lists were stored with it: up to version 3.3.1 without the last five.
    Do not change it. */
export const OLD_SLOTS: Slots = [
  ...(['white', 'pblue', 'prus', 'black', 'vandyke', 'sienna', 'crimson', 'red', 'indian', 'cad', 'ochre', 'sap', 'pgreen'] as const),
  LIQUID,
  CANVAS_KEY,
  MEDIUM,
  IMPASTO,
  ...(['ultra', 'bsienna', 'umber', 'magenta', 'cerulean'] as const),
];

/** Some mixes: one row of shares for each, and the list for all of them. */
export interface Mixes {
  parts: Float32Array;
  slots: Slots;
}

const known = (key: PartKey) => key in PAINTS || FIXED.includes(key);
const startsWith = (long: Slots, short: Slots) => short.length <= long.length && short.every((key, i) => long[i] === key);

/** A list with these paints in it as well. When it is full, the paints with the smallest amounts leave it.
    @param amounts gives the amount in each slot. It is only called when the list is full */
export function withPaints(slots: Slots, keys: Slots, amounts: () => ArrayLike<number>): Slots {
  const more = keys.filter(key => !slots.includes(key));
  if (!more.length) return slots;
  if (slots.length + more.length <= SLOTS) return [...slots, ...more];
  const held = amounts(),
    wanted = keys.filter(key => !FIXED.includes(key)),
    rest = slots
      .map((key, i) => ({key, amount: held[i]}))
      .filter(({key, amount}) => amount > 0 && !FIXED.includes(key) && !wanted.includes(key))
      .sort((a, b) => b.amount - a.amount);
  return [...FIXED, ...wanted, ...rest.map(({key}) => key)].slice(0, SLOTS);
}

/** The same mixes with another list. Paints that are not in it, or that this version does not know, count as canvas paint, so
    that the shares still add up and agree with the colour. Gives the same array if nothing has to move.
    @param stride shares stored for each mix */
export function moveParts({parts, slots}: Mixes, to: Slots, stride = SLOTS) {
  if (stride === SLOTS && (slots === to || startsWith(to, slots))) return parts;
  const count = parts.length / stride,
    place = slots.map(key => (to.includes(key) ? to.indexOf(key) : CANVAS_PART)),
    out = new Float32Array(count * SLOTS);
  for (let i = 0; i < count; i++) for (let k = 0; k < place.length && k < stride; k++) out[i * SLOTS + place[k]] += parts[i * stride + k];
  return out;
}

/** Stored mixes as this version holds them.
    @param count how many mixes   @param slots missing for mixes that are older than the lists */
export function readMixes(parts: Float32Array, count: number, slots?: Slots): Mixes {
  if (slots && slots.length <= SLOTS && startsWith(slots, FIXED) && slots.every(known)) return {parts, slots};
  const from = slots ?? OLD_SLOTS.slice(0, parts.length / count),
    to = withPaints(
      FIXED,
      from.filter(key => known(key)),
      () => [],
    );
  return {parts: moveParts({parts, slots: from}, to, parts.length / count), slots: to};
}

/** The paints of a list that have a share in these mixes. */
export const present = ({parts, slots}: Mixes) =>
  slots.filter((_, k) => {
    for (let i = k; i < parts.length; i += SLOTS) if (parts[i] > 0) return true;
    return false;
  });

/** {paintKey: parts} as one row of shares that add up to 1. */
export function shares(mix: Mix, slots: Slots = withPaints(FIXED, keysOf(mix), () => [])): Mixes {
  const parts = new Float32Array(SLOTS);
  let total = 0;
  for (const key of keysOf(mix)) total += mix[key]!;
  for (const key of keysOf(mix)) parts[slots.indexOf(key)] = mix[key]! / (total || 1);
  return {parts, slots};
}

/** The share of one paint in a single mix. */
export const shareOf = ({parts, slots}: Mixes, key: PartKey) => parts[slots.indexOf(key)] ?? 0;
