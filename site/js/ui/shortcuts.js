import {TOOL_ORDER} from './brush-panel.js';
import {$} from './dom.js';

const TURN = 10, // degrees per key press
  PRESS = 0.05;

/* Keep in step with the Help dialog in index.html. */
export function shortcuts(studio) {
  const {hand, player} = studio;
  const turn = by => hand.turn((Math.max(-90, Math.min(90, Math.round(((hand.angle ?? 0) * 180) / Math.PI) + by)) * Math.PI) / 180);
  const press = by => {
    hand.press(Math.max(0.1, Math.min(1, Math.round((hand.pressure + by) * 20) / 20)));
    studio.say(`Pressure ${Math.round(hand.pressure * 100)}%`);
  };
  const keys = {
    w: () => studio.wash(),
    r: () => hand.reload(),
    c: () => hand.hold(hand.part === 'corner' ? 'full' : 'corner'),
    '[': () => turn(-TURN),
    ']': () => turn(TURN),
    v: () => $('values').click(),
    arrowup: () => press(PRESS),
    arrowdown: () => press(-PRESS),
  };

  addEventListener('keydown', e => {
    if (e.defaultPrevented || e.altKey || document.querySelector('dialog[open]')) return;
    if (e.target.closest?.('input,select')) return;
    const key = e.key.toLowerCase();
    if (hand.live && !key.startsWith('arrow')) return; // finish the stroke first
    if (key.startsWith('arrow') && e.target.closest?.('.scrolls')) return;
    if (key === 'escape' && player.playing) {
      player.stop();
      return;
    }
    if (e.ctrlKey || e.metaKey) {
      if (key !== 'z' && key !== 'y') return;
      e.preventDefault();
      if (key === 'y' || e.shiftKey) studio.redo();
      else studio.undo();
    } else if (!player.playing)
      (
        keys[key] ??
        (() => {
          if (TOOL_ORDER[key - 1]) hand.pick(TOOL_ORDER[key - 1]);
        })
      )();
  });
}
