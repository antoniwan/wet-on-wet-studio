import {TOOL_ORDER} from './brush-panel.js';

const TURN = 10; // degrees per key press

/* Keep in step with the Help dialog in index.html. */
export function shortcuts(studio) {
  const {hand, player} = studio;
  const turn = by => hand.turn((Math.max(-90, Math.min(90, Math.round(((hand.angle ?? 0) * 180) / Math.PI) + by)) * Math.PI) / 180);
  const keys = {
    w: () => studio.wash(),
    r: () => hand.reload(),
    c: () => hand.hold(hand.part === 'corner' ? 'full' : 'corner'),
    '[': () => turn(-TURN),
    ']': () => turn(TURN),
  };

  addEventListener('keydown', e => {
    if (e.altKey || document.querySelector('dialog[open]')) return;
    if (e.target.closest?.('input,select')) return;
    const key = e.key.toLowerCase();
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
