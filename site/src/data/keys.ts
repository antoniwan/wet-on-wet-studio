/* The keyboard shortcuts, in the order that Help lists them. `keys` gives the action of each key (KeyboardEvent.key in
   lower case); ui/use-shortcuts.ts carries the actions out. Undo and redo use
   Ctrl or Cmd, so they are handled there too. */
export type Action = 'wash' | 'reload' | 'pressMore' | 'pressLess' | 'turnBack' | 'turnOn' | 'values' | 'escape' | 'corner' | 'zen';
export interface Shortcut {
  keys?: Record<string, Action>;
  help: string;
}

/** The keys of the tools, in the order of TOOL_ORDER, which is the row of tools from left to right. */
export const TOOL_KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'];

export const SHORTCUTS: Shortcut[] = [
  {help: '1 to 9 and 0 select a tool, from left to right'},
  {keys: {w: 'wash'}, help: 'W washes the brush'},
  {keys: {r: 'reload'}, help: 'R reloads it'},
  {keys: {arrowup: 'pressMore', arrowdown: 'pressLess'}, help: 'the up and down arrows change the pressure'},
  {keys: {'[': 'turnBack', ']': 'turnOn'}, help: '[ and ] change the angle'},
  {keys: {v: 'values'}, help: 'V shows values'},
  {keys: {z: 'zen'}, help: 'Z turns zen mode on or off'},
  {keys: {escape: 'escape'}, help: 'Esc stops a demo or leaves zen mode'},
  {keys: {c: 'corner'}, help: 'C switches between full and corner'},
  {help: 'Ctrl+Z (Cmd+Z on a Mac) undoes'},
];
