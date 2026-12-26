import {memo, useCallback} from 'react';
import {ABSORBANCE, paintName, strength} from '../engine/index.ts';
import {PALETTE} from '../data/palette.ts';
import {PILES, type Pile} from '../studio/palette.ts';
import {useStudio} from './context.ts';
import {mixInWords} from './mix-words.ts';
import {useWatch} from './use-watch.ts';

const STRONGEST = Math.max(...Object.values(ABSORBANCE).map(strength));
const HINT = 'Tap paint to load the brush. Drag to mix.';

/** The names on the palette. The line under each one is as long as the paint is strong. */
const Names = memo(function Names({onTake}: {onTake: (pile: Pile) => void}) {
  return (
    <div id="names">
      {PILES.map(pile => {
        const {key, x, y} = pile,
          name = paintName(key),
          strong = strength(ABSORBANCE[key]) / STRONGEST;
        return (
          <button
            key={key}
            data-c={key}
            style={{left: `${(x / PALETTE.width) * 100}%`, top: `${((y + 32) / PALETTE.height) * 100}%`}}
            aria-label={`Load ${name}`}
            onClick={() => onTake(pile)}
          >
            {name}
            <i style={{width: `${Math.round(6 + strong * 94)}%`}} />
          </button>
        );
      })}
    </div>
  );
});

/** The palette, its paint names, and what the paint under the pointer is mixed from. */
export function PalettePanel({values, onValues}: {values: boolean; onValues: () => void}) {
  const {studio, stage} = useStudio(),
    {palette, hand, course, player} = studio,
    {surface} = palette;
  useWatch(stage.drawn);
  useWatch(hand);
  useWatch(course);

  const take = useCallback(
    ({x, y}: Pile) => {
      studio.takePaint(x, y);
      stage.refresh();
    },
    [studio, stage],
  );
  const mount = useCallback((box: HTMLDivElement | null) => box?.prepend(surface.element, stage.overPalette.element), [surface, stage]);
  const toggleMixing = () => {
    hand.setMixing(!hand.mixing);
    if (hand.kit && !player.playing) hand.take(hand.kit);
    studio.say(hand.mixing ? 'Mix the colour of the step on the palette. Wash the brush yourself.' : 'The step loads its mix for you.');
  };
  const reset = () => {
    if (palette.canRestore) palette.restore();
    else palette.reset();
    stage.refresh();
  };

  const onBrush = () => {
    const colour = hand.brush.averageColour();
    return colour ? 'On the brush: ' + mixInWords({parts: hand.brush.averageParts(), colour}) : 'The brush is clean.';
  };
  const at = stage.pointer?.surface === surface ? surface.locate(stage.pointer.x, stage.pointer.y) : null,
    paint = at && palette.at(Math.round(at[0]), Math.round(at[1]));

  return (
    <section id="pPalette" aria-label="Palette">
      <div id="palbox" ref={mount} className={palette.touched ? 'used' : ''}>
        <Names onTake={take} />
        <div id="strip">
          <p id="reading">{paint ? mixInWords(paint) : palette.touched ? onBrush() : HINT}</p>
          <button id="own" aria-pressed={hand.mixing} disabled={!course.step} onClick={toggleMixing}>
            Mix it yourself
          </button>
          <button id="values" aria-pressed={values} title="Show light and dark only (V)" onClick={onValues}>
            Values
          </button>
          <button id="scrape" onClick={reset}>
            {palette.canRestore ? 'Restore palette' : 'Reset palette'}
          </button>
        </div>
      </div>
    </section>
  );
}
