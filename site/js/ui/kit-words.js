import {LIQUID} from '../data/paints.js';
import {TOOLS} from '../data/tools.js';
import {isKnife, paintName} from '../engine/index.js';
import {isReadyOnly} from '../lessons/index.js';
import {percent} from './dom.js';

const TRACE = 0.2; // less than this many parts reads as "a touch"

/** The paint of a kit, for example "Titanium White ×4, Sap Green ×2". */
export function recipe(kit) {
  if (!kit.mix) return 'No paint';
  const names = Object.entries(kit.mix).map(
    ([key, n], _, all) => paintName(key) + (all.length < 2 ? '' : n < TRACE ? ' (a touch)' : ' ×' + n),
  );
  return names.join(', ') + (isReadyOnly(kit) ? ', already thinned' : '');
}

const pressureRange = ([from, to]) => `${percent(from).slice(0, -1)}\u2060–\u2060${percent(to)}`; /* no line break inside */
const partWord = (part, tool) => (part === 'full' && isKnife(tool) ? 'full edge' : part);

/** How to hold the tool, for example "corner, pressure 45–65%, angle 90°". Empty if the kit does not say. */
export function holdWords({tool, hold}) {
  if (!hold) return '';
  const {part, press, angle} = hold;
  return [part && partWord(part, tool), press && `pressure ${pressureRange(press)}`, angle != null && `angle ${angle}°`]
    .filter(Boolean)
    .join(', ');
}
/** For example "1-inch landscape, corner, pressure 45–65%". */
export const toolAndHold = kit => [TOOLS[kit.tool].name, holdWords(kit)].filter(Boolean).join(', ');

/** What can go wrong in a step and what to do, as the inside of a <dl>. */
export const fixList = step => step.fix.map(([sign, remedy]) => `<dt>${sign}</dt><dd>${remedy}</dd>`).join('');
