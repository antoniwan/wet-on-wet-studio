/* The keyboard shortcuts, in the order that Help lists them. `keys` gives the action of each key (KeyboardEvent.key in
   lower case); ui/use-shortcuts.ts carries the actions out. The number keys follow the order of TOOLS. Undo and redo use
   Ctrl or Cmd, so they are handled there too. */
export type Action = 'wash' | 'reload' | 'pressMore' | 'pressLess' | 'turnBack' | 'turnOn' | 'values' | 'escape' | 'corner' | 'zen';
export interface Shortcut {
  keys?: Record<string, Action>;
  help: string;
}

export const SHORTCUTS: Shortcut[] = [
  {help: '1 to 8 select a tool'},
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
