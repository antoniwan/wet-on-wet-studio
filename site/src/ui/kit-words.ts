import type {ToolPart} from '../data/hold.ts';
import type {Hold, Kit} from '../data/lessons/common.ts';
import {TOOLS} from '../data/tools.ts';
import {paintName} from '../engine/index.ts';
import {isReadyOnly} from '../lessons/index.ts';
import {keysOf} from '../typed.ts';
import {percent} from './numbers.ts';

const TRACE = 0.2; // less than this many parts reads as "a touch"

/** The paint of a kit, for example "Titanium White ×4, Sap Green ×2". */
export function recipe(kit: Kit) {
  const {mix} = kit;
  if (!mix) return 'No paint';
  const names = keysOf(mix).map(
    (key, _, all) => paintName(key) + (all.length < 2 ? '' : mix[key]! < TRACE ? ' (a touch)' : ' ×' + mix[key]),
  );
  return names.join(', ') + (isReadyOnly(kit) ? ', already thinned' : '');
}

const pressureRange = ([from, to]: [number, number]) =>
  `${percent(from).slice(0, -1)}\u2060–\u2060${percent(to)}`; /* no line break inside */

/** The parts of the tool that a step uses, in order. */
export const partsOf = ({part}: Hold): readonly ToolPart[] => (part == null ? [] : typeof part === 'string' ? [part] : part);

/** How to hold the tool, for example "corner, pressure 45–65%, angle 90°". Empty if the kit does not say. */
export function holdWords({hold}: Kit) {
  if (!hold) return '';
  const {press, angle} = hold;
  return [partsOf(hold).join(', then '), press && `pressure ${pressureRange(press)}`, angle != null && `angle ${angle}°`]
    .filter(Boolean)
    .join(', ');
}
/** For example "1-inch landscape, corner, pressure 45–65%". */
export const toolAndHold = (kit: Kit) => [TOOLS[kit.tool].name, holdWords(kit)].filter(Boolean).join(', ');
