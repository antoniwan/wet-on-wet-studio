import {memo, useCallback, useLayoutEffect, useRef, useState} from 'react';
import {ABSORPTION, isCloth, paintName, strength, type Board} from '../engine/index.ts';
import {PALETTE} from '../data/palette.ts';
import type {Pile} from '../studio/palette.ts';
import type {Studio} from '../studio/studio.ts';
import {Button} from './components/button.tsx';
import {useStudio} from './context.ts';
import {mixInWords} from './mix-words.ts';
import type {Stage} from './stage.ts';
import {useResize} from './use-resize.ts';
import {useWatch} from './use-watch.ts';

const STRONGEST = Math.max(...Object.values(ABSORPTION).map(strength));
const BELOW = 36, // px from the middle of a pile to its name
  BELOW_3D = 34,
  BESIDE = {x: 88, y: -10}; // the same for the mediums: on a phone, the space below them is covered
const share = (px: number) => `${(px / PALETTE.width) * 100}%`;
const HINT = 'Tap paint to load the brush. Drag to mix.';

interface NamesProps {
  piles: Pile[];
  /** px between two piles of a row */
  apart: number;
  board: Board | null;
  shape: number;
  onTake: (pile: Pile) => void;
}

/** The names on the palette. The line under each one is as long as the paint is strong.
    @param shape height of the picture as a share of its width: when it changes, the board moves in it */
const Names = memo(function Names({piles, apart, board, shape, onTake}: NamesProps) {
  return (
    <div id="names">
      {piles.map(pile => {
        const {key, x, y} = pile,
          name = paintName(key),
          [nameX, nameY] = PALETTE.mediums.includes(key) ? [x + BESIDE.x, y + BESIDE.y] : [x, y + (board ? BELOW_3D : BELOW)],
          [left, top] = board ? board.place(nameX, nameY) : [nameX, nameY],
          width = board ? board.place(x + apart, y)[0] - board.place(x, y)[0] : apart,
          strong = strength(ABSORPTION[key]) / STRONGEST;
        return (
          <button
            key={key}
            data-c={key}
            style={{left: share(left), top: share(top / shape), width: share(width)}}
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

/** The line below the palette: what the paint under the pointer is mixed from, or something else worth knowing. */
function readingOf(studio: Studio, stage: Stage) {
  const {palette, hand} = studio,
    {surface} = palette,
    at = stage.pointer?.surface === surface ? surface.locate(stage.pointer.x, stage.pointer.y) : null,
    paint = at && palette.at(Math.round(at[0]), Math.round(at[1])),
    missing = studio.missingPaints.map(paintName).join(', ');
  if (paint) return mixInWords(paint);
  if (missing) return `Not set out: ${missing}. Choose it in Paints.`;
  if (!palette.touched) return HINT;
  if (isCloth(hand.tool)) return 'The rag holds no paint.';
  const colour = hand.brush.averageColour();
  return colour ? 'On the brush: ' + mixInWords({parts: hand.brush.averageParts(), colour}) : 'The brush is clean.';
}

interface PanelProps {
  values: boolean;
  onValues: () => void;
  /** To choose the paints. */
  onPaints: () => void;
}
/** The palette, its paint names, and what the paint under the pointer is mixed from. */
export function PalettePanel({values, onValues, onPaints}: PanelProps) {
  const {studio, stage, settings} = useStudio(),
    {palette, hand, course, player} = studio,
    {surface} = palette,
    [solid, setSolid] = useState(surface.solid),
    board = solid ? surface.board : null,
    picture = useRef<HTMLDivElement>(null),
    [shape, setShape] = useState(PALETTE.height / PALETTE.width);
  useWatch(stage.drawn, () => palette.revision + readingOf(studio, stage));
  useWatch(hand);
  useWatch(course);

  const take = useCallback(
    ({x, y}: Pile) => {
      studio.takePaint(x, y);
      stage.refresh();
    },
    [studio, stage],
  );
  const fit = useCallback(() => {
    const {clientWidth: width, clientHeight: height} = picture.current!;
    if (!width) return; // not shown now
    board?.resize(width, height, devicePixelRatio);
    setShape(board ? height / width : PALETTE.height / PALETTE.width);
    stage.refresh();
  }, [board, stage]);
  useLayoutEffect(() => {
    const {element} = surface.picture;
    picture.current!.prepend(element, stage.overPalette.element);
    return () => element.remove();
  }, [surface, stage, solid]);
  useResize(picture, fit);
  const toggleSolid = () => {
    surface.solid = !solid;
    settings.set('palette3d', !solid);
    setSolid(!solid);
  };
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

  const resetName = palette.canRestore ? 'Restore palette' : 'Reset palette',
    reading = readingOf(studio, stage);

  return (
    <section id="pPalette" aria-label="Palette">
      <div id="palbox" className={board ? 'solid' : ''}>
        <div id="board" ref={picture}>
          <Names piles={palette.piles} apart={palette.apart} board={board} shape={shape} onTake={take} />
        </div>
        <div id="strip">
          <p id="reading" title={reading}>
            {reading}
          </p>
          <Button id="paints" kind="quiet" icon="paints" aria-description="Choose which paints are set out" onClick={onPaints}>
            Paints
          </Button>
          <Button
            id="own"
            kind="quiet"
            icon="mix"
            aria-description="Mix the colour of the step on the palette"
            on={hand.mixing}
            disabled={!course.step}
            onClick={toggleMixing}
          >
            Mix it yourself
          </Button>
          <Button
            id="values"
            kind="quiet"
            icon="values"
            aria-description="Show light and dark only"
            aria-keyshortcuts="V"
            on={values}
            onClick={onValues}
          >
            Values
          </Button>
          {surface.board && (
            <Button id="solid" kind="quiet" icon="solid" aria-description="Show the palette in 3D" on={solid} onClick={toggleSolid}>
              3D
            </Button>
          )}
          <Button
            id="scrape"
            kind="quiet"
            icon={palette.canRestore ? 'undo' : 'reset'}
            aria-description={palette.canRestore ? 'Bring back the paint from before the reset' : 'Remove all paint and set out new piles'}
            onClick={reset}
          >
            {resetName}
          </Button>
        </div>
      </div>
    </section>
  );
}
