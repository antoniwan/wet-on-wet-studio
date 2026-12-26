import {ANGLE, PRESSURE} from '../data/hold.js';
import {SHORTCUTS} from '../data/keys.js';
import {TOOLS} from '../data/tools.js';
import {DEGREE, percent} from './dom.js';

const ACTION_OF = Object.assign({}, ...SHORTCUTS.map(s => s.keys)),
  TOOL_IDS = Object.keys(TOOLS);

const clamp = (v, {min, max}) => Math.max(min, Math.min(max, v));

/* The keys in data/keys.js, the number keys, undo and redo. */
export function shortcuts(studio, {toggleValues}) {
  const {hand, player} = studio;
  const turn = by => hand.turn(clamp(Math.round((hand.angle ?? 0) / DEGREE) + by, ANGLE) * DEGREE);
  const press = by => {
    hand.press(clamp(Math.round((hand.pressure + by) / PRESSURE.step) * PRESSURE.step, PRESSURE));
    studio.say(`Pressure ${percent(hand.pressure)}`);
  };
  const actions = {
    wash: () => studio.wash(),
    reload: () => hand.reload(),
    corner: () => hand.hold(hand.part === 'corner' ? 'full' : 'corner'),
    turnBack: () => turn(-ANGLE.keyStep),
    turnOn: () => turn(ANGLE.keyStep),
    values: toggleValues,
    pressMore: () => press(PRESSURE.step),
    pressLess: () => press(-PRESSURE.step),
  };

  addEventListener('keydown', e => {
    if (e.defaultPrevented || e.altKey || document.querySelector('dialog[open]')) return;
    if (e.target.closest?.('input,select')) return;
    const key = e.key.toLowerCase(),
      action = ACTION_OF[key],
      tool = TOOL_IDS[key - 1];
    if (hand.live && !key.startsWith('arrow')) return; // finish the stroke first
    if (key.startsWith('arrow') && e.target.closest?.('.scrolls')) return;
    if (player.playing && action === 'stopDemo') player.stop();
    else if (e.ctrlKey || e.metaKey) {
      if (key !== 'z' && key !== 'y') return;
      e.preventDefault();
      if (key === 'y' || e.shiftKey) studio.redo();
      else studio.undo();
    } else if (player.playing) return;
    else if (tool) hand.pick(tool);
    else actions[action]?.();
  });
}
