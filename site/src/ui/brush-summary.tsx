import {useLayoutEffect, useRef} from 'react';
import {isCloth, isStick, type Brush} from '../engine/index.ts';
import {NEARLY_EMPTY} from '../studio/hand.ts';
import {aimOf} from './aim.ts';
import {drawBrush, prepare} from './brush-drawing.ts';
import {Button, IconButton} from './components/button.tsx';
import {useStudio} from './context.ts';
import {CompareView, MixView} from './mix-view.tsx';
import {mixInWords} from './mix-words.ts';
import {percent} from './numbers.ts';
import {useResize} from './use-resize.ts';
import {useWatch} from './use-watch.ts';

const THINNED = 0.35;

function stateOf(brush: Brush) {
  if (isStick(brush.id)) return 'Needs no paint';
  if (isCloth(brush.id)) return 'Holds no paint';
  if (brush.clean) return 'Clean';
  const level = brush.level();
  const amount = percent(Math.min(1, level));
  return (brush.thin > THINNED ? 'Thinned paint, ' : level < NEARLY_EMPTY ? 'Almost empty, ' : 'Loaded, ') + amount;
}
interface SummaryProps {
  /** Whether the settings are on screen where they share the space with the palette. */
  settingsShown: boolean;
  onSettings: () => void;
  /** Whether the settings beside the summary are closed. */
  closed: boolean;
  onToggle: () => void;
}

/** The brush in use and the paint on it. Its drawing opens the brush settings, where they are not always on screen. */
export function BrushSummary({settingsShown, onSettings, closed, onToggle}: SummaryProps) {
  const {studio, stage} = useStudio(),
    {hand, player} = studio,
    section = useRef<HTMLElement>(null),
    mini = useRef<HTMLCanvasElement>(null);
  useWatch(stage.drawn); // the paint changes with every contact
  useWatch(hand);
  useWatch(player);
  useResize(section, stage.refresh);

  const now = studio.inUse,
    {brush} = now,
    stick = isStick(brush.id),
    target = player.playing ? null : hand.target,
    {words, anyOff} = aimOf(studio);
  useLayoutEffect(() => {
    if (mini.current?.clientWidth) drawBrush(prepare(mini.current), now, {lineAt: mini.current.clientHeight - 5});
  });

  return (
    <section id="hand" ref={section} aria-label="Brush in use" className={target ? 'mixing' : ''} data-load={brush.level().toFixed(4)}>
      <button id="toBrush" aria-label="Brush settings" aria-pressed={settingsShown} onClick={onSettings}>
        <canvas id="mini" ref={mini} />
      </button>
      <IconButton
        id="brushToggle"
        icon={closed ? 'down' : 'up'}
        label={closed ? 'Show brush settings' : 'Hide brush settings'}
        aria-expanded={!closed}
        onClick={onToggle}
      />
      <div id="held">
        <h2 id="heldn">{brush.tool.name}</h2>
        {!stick && (
          <div className="meter" aria-hidden="true">
            <i style={{width: percent(Math.min(1, brush.level()))}} />
          </div>
        )}
        <p id="heldt">{stateOf(brush)}</p>
        <p id="aim" className={anyOff ? 'off' : ''}>
          {words && `This step: ${words}`}
        </p>
      </div>
      <div
        id="mix"
        role="group"
        aria-label="Paint on the brush"
        aria-description={stick ? undefined : mixInWords({parts: brush.averageParts(), colour: brush.averageColour() ?? [0, 0, 0]})}
      >
        {target && <CompareView brush={brush} target={target} />}
        {!stick && <MixView brush={brush} />}
      </div>
      <div id="care">
        <Button
          id="wash"
          kind="quiet"
          icon="wash"
          aria-description="Remove all paint from the brush"
          aria-keyshortcuts="W"
          disabled={stick || isCloth(brush.id)}
          onClick={() => studio.wash()}
        >
          Wash
        </Button>
        <Button
          id="re"
          kind="quiet"
          icon="reload"
          aria-description="Load the same paint again"
          aria-keyshortcuts="R"
          disabled={!hand.canReload}
          onClick={() => hand.reload()}
        >
          Reload
        </Button>
      </div>
    </section>
  );
}
