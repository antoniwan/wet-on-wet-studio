import {useLayoutEffect, useRef} from 'react';
import {SHORTCUTS, type Action} from '../data/keys.ts';
import {Button} from './components/button.tsx';
import {useStudio} from './context.ts';
import {useWatch} from './use-watch.ts';

const APART = 12; // screen px between the brush outline and the reminder

/** The key of an action, as it is printed on the keyboard. */
const keyOf = (action: Action) =>
  SHORTCUTS.flatMap(({keys = {}}) => Object.keys(keys).filter(key => keys[key] === action))[0].toUpperCase();

/** Says between strokes that the brush is almost empty. With a mouse it is next to the brush and names the keys. After a
    finger or pen it is a button. The brush in use shows the amount in words, so screen readers skip the text here. */
export function LoadReminder() {
  const {studio, stage} = useStudio(),
    {hand, player} = studio,
    box = useRef<HTMLDivElement>(null),
    isLow = () => hand.ranLow && !hand.live && !player.playing;
  useWatch(stage.drawn, () => (isLow() ? `${stage.touched} ${Object.values(stage.brushPlace ?? {})}` : '')); // the paint, and the place of the brush
  useWatch(hand);
  useWatch(player);

  const place = stage.brushPlace;
  useLayoutEffect(() => {
    const tip = box.current,
      frame = tip?.offsetParent;
    if (!tip || !frame || !place || stage.touched) return;
    const {x, y, reach} = place,
      most = frame.clientWidth - tip.offsetWidth - APART,
      below = y + reach + APART,
      fits = below + tip.offsetHeight + APART <= frame.clientHeight;
    tip.style.translate = `${Math.max(APART, Math.min(most, x + APART))}px ${fits ? below : y - reach - APART - tip.offsetHeight}px`;
  });

  if (!isLow()) return null;
  if (stage.touched)
    return (
      <div id="low" className="tap">
        <span aria-hidden="true">Almost empty</span>
        <Button icon="reload" onClick={() => hand.reload()}>
          Reload
        </Button>
      </div>
    );
  return (
    place && (
      <div id="low" ref={box} aria-hidden="true">
        <span>Almost empty</span>
        <kbd>{keyOf('reload')}</kbd>
        <span>Reload</span>
        <kbd>{keyOf('wash')}</kbd>
        <span>Wash</span>
      </div>
    )
  );
}
