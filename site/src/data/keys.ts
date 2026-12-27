import {TOOL_GROUPS} from './tools.ts';

/* The keyboard shortcuts, in the order that Help lists them. `keys` gives the action of each key (KeyboardEvent.key in
   lower case); ui/use-shortcuts.ts carries the actions out. Undo and redo use
   Ctrl or Cmd, so they are handled there too. */
export type Action =
  'wash' | 'reload' | 'pressMore' | 'pressLess' | 'turnBack' | 'turnOn' | 'values' | 'escape' | 'corner' | 'handle' | 'zen';
export interface Shortcut {
  keys?: Record<string, Action>;
  help: string;
}

/** The key of each group in TOOL_GROUPS: 1 for the first. It selects the tool of the group that was used last, and then
    the next one. With Shift, the one before. */
export const GROUP_KEYS = TOOL_GROUPS.map((_, i) => String(i + 1));

export const SHORTCUTS: Shortcut[] = [
  {help: `1 to ${TOOL_GROUPS.length} select a group of tools, from left to right`},
  {help: 'the same key again selects the next tool of the group, and with Shift the previous one'},
  {keys: {w: 'wash'}, help: 'W washes the brush'},
  {keys: {r: 'reload'}, help: 'R reloads it'},
  {keys: {arrowup: 'pressMore', arrowdown: 'pressLess'}, help: 'the up and down arrows change the pressure'},
  {keys: {'[': 'turnBack', ']': 'turnOn'}, help: '[ and ] change the angle'},
  {keys: {v: 'values'}, help: 'V shows values'},
  {keys: {z: 'zen'}, help: 'Z turns zen mode on or off'},
  {keys: {escape: 'escape'}, help: 'Esc stops a demo or leaves zen mode'},
  {keys: {c: 'corner'}, help: 'C switches between full and corner, or tip and side of charcoal'},
  {keys: {h: 'handle'}, help: 'H turns a brush around to scratch with its handle, and back'},
  {help: 'Ctrl+Z (Cmd+Z on a Mac) undoes'},
];
