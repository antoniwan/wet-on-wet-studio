import {memo, useLayoutEffect, useRef} from 'react';
import {ANGLE, PRESSURE, TOOL_PARTS} from '../data/hold.ts';
import {TOOLS, type ToolId} from '../data/tools.ts';
import {isKnife} from '../engine/index.ts';
import {keysOf} from '../typed.ts';
import {aimOf, degreesOf, halfTurn} from './aim.ts';
import {drawBrush, drawContact, drawPressure, prepare} from './brush-drawing.ts';
import {SliderCanvas} from './components/slider-canvas.tsx';
import {ToolIcon} from './components/tool-icon.tsx';
import {useStudio} from './context.ts';
import {clamp, DEGREE, percent} from './numbers.ts';
import {useResize} from './use-resize.ts';
import {useWatch} from './use-watch.ts';

const DRAG = 130; // px to drag for the whole range of pressure

const ToolRow = memo(function ToolRow({tool, onPick}: {tool: ToolId; onPick: (tool: ToolId) => void}) {
  return (
    <div id="tools" role="group" aria-label="Brushes and knives">
      {keysOf(TOOLS).map((id, i) => (
        <button
          key={id}
          data-t={id}
          title={`${TOOLS[id].name} (key ${i + 1})`}
          aria-label={TOOLS[id].name}
          aria-pressed={id === tool}
          onClick={() => onPick(id)}
        >
          <ToolIcon id={id} />
        </button>
      ))}
    </div>
  );
});

let aimColour = '';
/** The colour of what a step asks for, from css/base.css. */
const getAimColour = () => (aimColour ||= getComputedStyle(document.documentElement).getPropertyValue('--on').trim());

/** The angle of a place, seen from the middle of the element. In degrees. */
function angleAt(e: {clientX: number; clientY: number; currentTarget: Element}) {
  const r = e.currentTarget.getBoundingClientRect();
  return Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2) / DEGREE;
}

/** Which tool, how firmly, at what angle and with which part. Pressure and angle are set by dragging the drawings. */
export function BrushSettings({zen, onPalette}: {zen: boolean; onPalette: () => void}) {
  const {studio, stage} = useStudio(),
    {hand, player} = studio,
    drawings = useRef<HTMLDivElement>(null),
    side = useRef<HTMLCanvasElement>(null),
    contact = useRef<HTMLCanvasElement>(null),
    pick = useRef((tool: ToolId) => hand.pick(tool)).current;
  useWatch(stage.drawn);
  useWatch(hand);
  useWatch(player);
  useResize(drawings, stage.refresh);

  const now = studio.inUse,
    {hold, parts, off} = aimOf(studio),
    fixed = hand.angle != null,
    turning = player.playing || hand.live != null || fixed;
  useLayoutEffect(() => {
    if (!side.current?.clientWidth || !contact.current) return;
    const sheet = prepare(side.current),
      colour = getAimColour();
    drawBrush(sheet, now);
    drawPressure(sheet, now, hold.press, colour);
    drawContact(prepare(contact.current), now, {fixed, target: hold.angle == null ? null : hold.angle * DEGREE, colour});
  });

  return (
    <section id="pBrush" aria-label="Brush settings">
      <ToolRow tool={hand.tool} onPick={pick} />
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
        <div id="part" role="group" aria-label="Part of the brush touching the canvas" className={off.part ? 'off' : ''}>
          {keysOf(TOOL_PARTS).map(part => (
            <button
              key={part}
              data-p={part}
              aria-pressed={part === hand.part}
              className={parts.includes(part) ? 'asked' : ''}
              disabled={part === 'edge' && isKnife(hand.tool)}
              onClick={() => hand.hold(part)}
            >
              {TOOL_PARTS[part]}
            </button>
          ))}
        </div>
        <button className="toPalette" onClick={onPalette}>
          {zen ? 'Close' : 'Palette'}
        </button>
      </div>
    </section>
  );
}
