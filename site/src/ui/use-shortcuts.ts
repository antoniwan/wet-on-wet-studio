import {useEffect} from 'react';
import {ANGLE, PRESSURE} from '../data/hold.ts';
import {SHORTCUTS, TOOL_KEYS, type Action} from '../data/keys.ts';
import {TOOLS} from '../data/tools.ts';
import type {Studio} from '../studio/studio.ts';
import {keysOf} from '../typed.ts';
import {clamp, DEGREE, percent} from './numbers.ts';

const ACTION_OF: Record<string, Action | undefined> = Object.assign({}, ...SHORTCUTS.map(s => s.keys)),
  TOOL_IDS = keysOf(TOOLS);

/** The actions of the page and not of the studio. They must not change between draws. */
export interface PageActions {
  toggleValues: () => void;
  toggleZen: () => void;
  leaveZen: () => void;
}

/** The keys in data/keys.ts, the number keys, undo and redo. */
export function useShortcuts(studio: Studio, {toggleValues, toggleZen, leaveZen}: PageActions) {
  useEffect(() => {
    const {hand, player} = studio;
    const turn = (by: number) => hand.turn(clamp(Math.round((hand.angle ?? 0) / DEGREE) + by, ANGLE) * DEGREE);
    const press = (by: number) => {
      hand.press(clamp(Math.round((hand.pressure + by) / PRESSURE.step) * PRESSURE.step, PRESSURE));
      studio.say(`Pressure ${percent(hand.pressure)}`);
    };
    const actions: Record<Exclude<Action, 'escape'>, () => void> = {
      wash: () => studio.wash(),
      reload: () => hand.reload(),
      corner: () => hand.hold(hand.part === 'corner' ? 'full' : 'corner'),
      turnBack: () => turn(-ANGLE.keyStep),
      turnOn: () => turn(ANGLE.keyStep),
      values: toggleValues,
      zen: toggleZen,
      pressMore: () => press(PRESSURE.step),
      pressLess: () => press(-PRESSURE.step),
    };

    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.altKey || document.querySelector('dialog[open]')) return;
      const on = e.target instanceof Element ? e.target : null;
      if (on?.closest('input,select')) return;
      const key = e.key.toLowerCase(),
        action = ACTION_OF[key],
        tool = TOOL_IDS[TOOL_KEYS.indexOf(key)];
      if (hand.live && !key.startsWith('arrow')) return; // finish the stroke first
      if (key.startsWith('arrow') && on?.closest('.scrolls')) return;
      if (action === 'escape') {
        if (player.playing) player.stop();
        else leaveZen();
      } else if (e.ctrlKey || e.metaKey) {
        if (key !== 'z' && key !== 'y') return;
        e.preventDefault();
        if (key === 'y' || e.shiftKey) studio.redo();
        else studio.undo();
      } else if (player.playing && action !== 'zen') return;
      else if (tool) hand.pick(tool);
      else if (action) actions[action]();
    };
    addEventListener('keydown', onKey);
    return () => removeEventListener('keydown', onKey);
  }, [studio, toggleValues, toggleZen, leaveZen]);
}
