import {useLayoutEffect, useRef} from 'react';
import {CANVAS} from '../data/canvas.ts';
import type {Tool} from '../data/tools.ts';
import type {Brush} from '../engine/index.ts';
import {aimOf} from './aim.ts';
import {drawBrush, prepare} from './brush-drawing.ts';
import {Icon} from './components/icon.tsx';
import {useStudio} from './context.ts';
import {CompareView, MixView} from './mix-view.tsx';
import {mixInWords} from './mix-words.ts';
import {percent} from './numbers.ts';
import {useResize} from './use-resize.ts';
import {useWatch} from './use-watch.ts';

const NEARLY_EMPTY = 0.2,
  THINNED = 0.35;

function stateOf(brush: Brush) {
  if (brush.clean) return 'Clean';
  const level = brush.level();
  const amount = percent(Math.min(1, level));
  return (brush.thin > THINNED ? 'Thinned paint, ' : level < NEARLY_EMPTY ? 'Almost empty, ' : 'Loaded, ') + amount;
}
function facts({width, run, follow}: Tool) {
  const inches = width / CANVAS.inch,
    size = inches < 0.2 ? 'Fine point' : `${+inches.toFixed(1)} in wide`;
  return `${size}. One load paints about ${Math.round(run / CANVAS.inch)} in. ${follow ? 'Turns with the stroke.' : 'Stays level.'}`;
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
      <button
        id="brushToggle"
        aria-label={closed ? 'Show brush settings' : 'Hide brush settings'}
        title={closed ? 'Show brush settings' : 'Hide brush settings'}
        aria-expanded={!closed}
        onClick={onToggle}
      >
        <Icon name={closed ? 'down' : 'up'} />
      </button>
      <div id="held">
        <h2 id="heldn">{brush.tool.name}</h2>
        <p id="heldt">{stateOf(brush)}</p>
        <p id="aim" className={anyOff ? 'off' : ''}>
          {words && `This step: ${words}`}
        </p>
        <p id="facts">{facts(brush.tool)}</p>
      </div>
      <div id="mix" title={mixInWords({parts: brush.averageParts(), colour: brush.averageColour() ?? [0, 0, 0]})}>
        {target && <CompareView brush={brush} target={target} />}
        <MixView brush={brush} />
      </div>
      <div id="care">
        <button id="wash" onClick={() => studio.wash()}>
          Wash
        </button>
        <button id="re" disabled={!hand.canReload} onClick={() => hand.reload()}>
          Reload
        </button>
      </div>
    </section>
  );
}
