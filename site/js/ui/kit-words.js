import {isKnife, LIQUID, PAINTS, TOOLS} from '../engine/index.js';

const TRACE = 0.2; // less than this many parts reads as "a touch"

/** The paint of a kit, for example "Titanium White ×4, Sap Green ×2". */
export function recipe({mix: parts, thin}) {
  if (!parts) return 'No paint';
  const names = Object.entries(parts).map(
    ([key, n], _, all) =>
      (key === LIQUID ? 'Liquid white' : PAINTS[key].name) + (all.length < 2 ? '' : n < TRACE ? ' (a touch)' : ' ×' + n),
  );
  return names.join(', ') + (thin && !parts[LIQUID] ? ', already thinned' : '');
}

const percent = v => Math.round(v * 100);
export const pressureRange = ([from, to]) => `${percent(from)}\u2060–\u2060${percent(to)}%`; /* no line break inside */
export const partWord = (part, tool) => (part === 'full' && isKnife(tool) ? 'full edge' : part);

/** How to hold the tool, for example "corner, pressure 45–65%, angle 90°". Empty if the kit does not say. */
export function holdWords({tool, hold}) {
  if (!hold) return '';
  const {part, press, angle} = hold;
  return [part && partWord(part, tool), press && `pressure ${pressureRange(press)}`, angle != null && `angle ${angle}°`]
    .filter(Boolean)
    .join(', ');
}
export const toolName = kit => TOOLS[kit.tool].name;
