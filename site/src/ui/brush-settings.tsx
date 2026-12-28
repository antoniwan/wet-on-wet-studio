import {memo, useLayoutEffect, useReducer, useRef, type CSSProperties} from 'react';
import {ANGLE, PRESSURE, STICK_PARTS, TOOL_PARTS, type ToolPart} from '../data/hold.ts';
import {GROUP_KEYS} from '../data/keys.ts';
import {TOOLS, type ToolId} from '../data/tools.ts';
import {canHold, isStick} from '../engine/index.ts';
import type {Hand} from '../studio/hand.ts';
import {keysOf} from '../typed.ts';
import {aimOf, degreesOf, halfTurn} from './aim.ts';
import {drawBrush, drawContact, drawPressure, prepare} from './brush-drawing.ts';
import {CareButtons} from './care-buttons.tsx';
import {Icon} from './components/icon.tsx';
import {SliderCanvas} from './components/slider-canvas.tsx';
import {ToolIcon} from './components/tool-icon.tsx';
import {useStudio} from './context.ts';
import {clamp, DEGREE, percent} from './numbers.ts';
import {factsOf} from './tool-facts.ts';
import {linesOf} from './tool-lines.ts';
import {useResize} from './use-resize.ts';
import {useWatch} from './use-watch.ts';

const DRAG = 130; // px to drag for the whole range of pressure

interface RowProps {
  groups: Hand['groups'];
  tool: ToolId;
  onPick: (tool: ToolId) => void;
  /** To choose the tools of the row. */
  onTools: () => void;
}
const ToolRow = memo(function ToolRow({groups, tool, onPick, onTools}: RowProps) {
  const {lines, columns} = linesOf(
      groups.map(group => group.tools.length),
      1, // the button for the Tools dialog
    ),
    gaps = Math.max(3, ...lines.map(line => line.length - 1));
  return (
    <div id="tools" role="group" aria-label="Tools" style={{'--columns': columns, '--gaps': gaps} as CSSProperties}>
      {lines.map((line, i) => (
        <div key={i} className="line">
          {line.map(({group, from, to}) => (
            <div key={group} role="group" aria-label={groups[group].name} style={{'--count': to - from} as CSSProperties}>
              {groups[group].tools.slice(from, to).map(id => (
                <button
                  key={id}
                  data-t={id}
                  aria-label={TOOLS[id].name}
                  aria-description={factsOf(TOOLS[id])}
                  aria-keyshortcuts={GROUP_KEYS[group]}
                  aria-pressed={id === tool}
                  onClick={() => onPick(id)}
                >
                  <ToolIcon id={id} />
                </button>
              ))}
            </div>
          ))}
          {i === lines.length - 1 && (
            <button id="toolset" aria-label="Choose tools" aria-description="Set out other brushes, knives and sponges" onClick={onTools}>
              <Icon name="new" />
            </button>
          )}
        </div>
      ))}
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
export function BrushSettings({onPalette, onTools}: {onPalette: () => void; onTools: () => void}) {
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
      <ToolRow groups={hand.groups} tool={hand.tool} onPick={pick} onTools={onTools} />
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
