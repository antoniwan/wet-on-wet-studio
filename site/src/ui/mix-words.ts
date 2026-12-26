import type {Rgb} from '../engine/index.ts';
import {CANVAS_KEY, describeMix, difference, paintName, type PartKey} from '../engine/index.ts';
import {percent} from './numbers.ts';

/** Several small amounts shown as one. */
export const OTHER = 'other';

export const partName = (key: PartKey | typeof OTHER) => (key === OTHER ? 'Other' : key === CANVAS_KEY ? 'Canvas paint' : paintName(key));
export const share = (v: number) => (v < 0.01 ? '<1%' : percent(v));

/** A mix in words, for example "Titanium White 80%, Phthalo Blue 20%". */
export const mixInWords = ({parts, colour}: {parts: Float32Array; colour: Rgb}) =>
  describeMix(parts, colour)
    .map(p => `${partName(p.key)} ${share(p.amount)}`)
    .join(', ');

const CLOSE = {light: 0.035, hue: 0.02}; // smaller differences than these are hard to see

/** What is wrong with a mix, in words. The larger of the two hue differences is named, because one is corrected at a time. */
export function differenceInWords(colour: Rgb, target: Rgb) {
  const {light, red, yellow} = difference(colour, target),
    words = [];
  if (Math.abs(light) > CLOSE.light) words.push(light > 0 ? 'too light' : 'too dark');
  if (Math.max(Math.abs(red), Math.abs(yellow)) > CLOSE.hue)
    words.push(Math.abs(red) > Math.abs(yellow) ? (red > 0 ? 'too red' : 'too green') : yellow > 0 ? 'too yellow' : 'too blue');
  return words.length ? words.join(', ').replace(/^t/, 'T') : 'Close to the target';
}
