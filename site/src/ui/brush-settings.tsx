import {memo, useLayoutEffect, useReducer, useRef, type CSSProperties} from 'react';
import {CANVAS} from '../data/canvas.ts';
import {ANGLE, PRESSURE, STICK_PARTS, TOOL_PARTS, type ToolPart} from '../data/hold.ts';
import {GROUP_KEYS} from '../data/keys.ts';
import {TOOLS, type Tool, type ToolId} from '../data/tools.ts';
import {canHold, isStick} from '../engine/index.ts';
import type {Hand} from '../studio/hand.ts';
import {keysOf} from '../typed.ts';
import {aimOf, degreesOf, halfTurn} from './aim.ts';
import {drawBrush, drawContact, drawPressure, prepare} from './brush-drawing.ts';
import {CareButtons} from './care-buttons.tsx';
import {SliderCanvas} from './components/slider-canvas.tsx';
import {ToolIcon} from './components/tool-icon.tsx';
import {useStudio} from './context.ts';
import {clamp, DEGREE, percent} from './numbers.ts';
import {useResize} from './use-resize.ts';
import {useWatch} from './use-watch.ts';

const DRAG = 130; // px to drag for the whole range of pressure

function facts({width, run, follow, shape, deposit, tip}: Tool) {
  if (shape === 'stick') return 'Needs no paint. The tip draws lines, and the side covers a wide area.';
  const inches = width / CANVAS.inch,
    size = inches < 0.2 ? 'Fine point' : `${+inches.toFixed(1)} in wide`;
  const turns = follow ? 'Turns with the stroke.' : shape === 'sponge' || shape === 'cloth' ? 'Turns at every tap.' : 'Stays level.';
  if (!deposit) return `${size}. Takes wet paint off. ${turns}`;
  const pressure = tip === 'even' ? '' : ' More pressure makes a wider mark.';
  return `${size}. One load paints about ${Math.round(run / CANVAS.inch)} in. ${turns}${pressure}`;
}

const ToolRow = memo(function ToolRow({groups, tool, onPick}: {groups: Hand['groups']; tool: ToolId; onPick: (tool: ToolId) => void}) {
  return (
    <div id="tools" role="group" aria-label="Tools">
      {groups.map(
        ({name, tools}, group) =>
          tools.length > 0 && (
            <div key={name} role="group" aria-label={name} style={{'--count': tools.length} as CSSProperties}>
              {tools.map(id => (
                <button
                  key={id}
                  data-t={id}
                  aria-label={TOOLS[id].name}
                  aria-description={facts(TOOLS[id])}
                  aria-keyshortcuts={GROUP_KEYS[group]}
                  aria-pressed={id === tool}
                  onClick={() => onPick(id)}
                >
                  <ToolIcon id={id} />
                </button>
              ))}
            </div>
          ),
      )}
    </div>
  );
});

let aimColour = '';
/** The colour of what a step asks for, from css/tokens.css. */
const getAimColour = (drawings: HTMLElement) => (aimColour ||= getComputedStyle(drawings).getPropertyValue('--on').trim());

/** The angle of a place, seen from the middle of the element. In degrees. */
function angleAt(e: {clientX: number; clientY: number; currentTarget: Element}) {
  const r = e.currentTarget.getBoundingClientRect();
  return Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2) / DEGREE;
}

/** Which tool, how firmly, at what angle and with which part. Pressure and angle are set by dragging the drawings. */
export function BrushSettings({onPalette}: {onPalette: () => void}) {
  const {studio, stage} = useStudio(),
    {hand, player} = studio,
    drawings = useRef<HTMLDivElement>(null),
    side = useRef<HTMLCanvasElement>(null),
    contact = useRef<HTMLCanvasElement>(null),
    pick = useRef((tool: ToolId) => hand.pick(tool)).current,
    [, redraw] = useReducer((n: number) => n + 1, 0);
  useWatch(stage.brush);
  useWatch(hand);
  useWatch(player);
  useResize(drawings, redraw);

  const now = studio.inUse,
    {hold, parts, off} = aimOf(studio),
    fixed = hand.angle != null,
    names: Partial<Record<ToolPart, string>> = isStick(hand.tool) ? STICK_PARTS : TOOL_PARTS,
    turning = player.playing || hand.live != null || fixed;
  useLayoutEffect(() => {
    if (!side.current?.clientWidth || !contact.current) return;
    const sheet = prepare(side.current),
      colour = getAimColour(drawings.current!);
    drawBrush(sheet, now);
    drawPressure(sheet, now, hold.press, colour);
    drawContact(prepare(contact.current), now, {fixed, target: hold.angle == null ? null : hold.angle * DEGREE, colour});
  });

  return (
    <section id="pBrush" aria-label="Brush settings">
      <ToolRow groups={hand.groups} tool={hand.tool} onPick={pick} />
      <div id="set" ref={drawings}>
        <div>
          <SliderCanvas
            id="side"
            label="Pressure"
            ref={side}
            value={hand.pressure}
            {...PRESSURE}
            text={percent(hand.pressure)}
            shown={v => Math.round(v * 100)}
            read={e => -e.clientY / DRAG}
            fit={v => clamp(Math.round(v * 100) / 100, PRESSURE)}
            onChange={v => hand.press(v)}
          />
          <div className="under">
            <span id="pressure" className={off.press ? 'off' : ''}>{`Pressure ${percent(now.press)}`}</span>
          </div>
        </div>
        <div>
          <SliderCanvas
            id="contact"
            label="Brush angle"
            ref={contact}
            value={degreesOf(hand)}
            min={ANGLE.min}
            max={ANGLE.max}
            step={ANGLE.dragStep}
            text={fixed ? `${degreesOf(hand)} degrees` : 'Automatic'}
            read={angleAt}
            fit={v => Math.round(halfTurn(v))}
            onChange={v => hand.turn(v * DEGREE)}
          />
          <div className="under">
            <span id="angle" className={off.angle ? 'off' : ''}>
              {turning ? `Angle ${Math.round(halfTurn(now.angle / DEGREE))}°` : 'Angle'}
            </span>
            <button id="auto" aria-pressed={!fixed} onClick={() => hand.turn(fixed ? null : 0)}>
              Auto
            </button>
          </div>
        </div>
      </div>
      <div className="row" id="partrow">
        <div id="part" className="segments" role="group" aria-label="Part of the brush touching the canvas">
          {keysOf(names).map(part => (
            <button
              key={part}
              data-p={part}
              aria-description={part === 'handle' ? 'Turn the brush around and scratch lines into wet paint' : undefined}
              aria-keyshortcuts={part === 'handle' ? 'H' : undefined}
              aria-pressed={part === hand.part}
              className={parts.includes(part) ? 'asked' : ''}
              disabled={!canHold(hand.tool, part)}
              onClick={() => hand.hold(part)}
            >
              {names[part]}
            </button>
          ))}
        </div>
        <div className="care">
          <CareButtons />
        </div>
        {/* only in zen mode, which has no tabs for the views */}
        <button className="toPalette" onClick={onPalette}>
          Close
        </button>
      </div>
    </section>
  );
}
