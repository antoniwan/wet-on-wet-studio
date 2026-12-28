import {useId, type ReactNode} from 'react';
import type {ToolId} from '../../data/tools.ts';
import {BLADE, CLOTH, COAL, GROOVE, SPONGE, STEEL, WOOD, type Shades} from '../tool-colours.ts';

/* Drawings of the tools for the row of brushes, seen from the front with the tip down. The hairs are lines in four
   tones over one filled shape. Their places are chosen once, when the page loads. */
const WIDTH = 72,
  HEIGHT = 84,
  MIDDLE = WIDTH / 2;

/** Fill of the shape, and the lines on it from dark to light. */
interface Hair {
  fill: string;
  tones: string[];
}
const WHITE: Hair = {fill: '#d9c8a4', tones: ['#8f7a55', '#b8a27a', '#efe3c6', '#fffaf0']},
  HOG: Hair = {fill: '#c9a56c', tones: ['#7d5a30', '#a57c45', '#e6c991', '#f7e6bd']},
  SOFT: Hair = {fill: '#cfc6bb', tones: ['#6f655b', '#a1968a', '#ece5db', '#ffffff']},
  GOLD: Hair = {fill: '#d98f3d', tones: ['#8f4f14', '#b96d22', '#f0b768', '#ffe0ab']},
  BROWN: Hair = {fill: '#8d5a30', tones: ['#4a2a14', '#6b4020', '#b57a45', '#dba569']};

const n = (value: number) => +value.toFixed(1);
/** A fill of one drawing. `id` belongs to that drawing alone, because the same tool can be on the page twice. */
const url = (id: string, part: string) => `url(#${id}-${part})`;

/** Numbers in 0..1 that are the same on every visit. Not the engine's stream, because an extra call there changes the paint. */
function sequence(seed: number) {
  return () => (seed = (seed * 16807) % 2147483647) / 2147483647;
}

interface HairShape {
  hair: Hair;
  top: number; // y where the hairs leave the ferrule
  neck: number; // half widths at the ferrule, in the middle and at the tip
  belly: number;
  tip: number;
  end: (q: number) => number; // y of the tip, from the left side (q = -1) to the right side (q = 1)
  count: number;
  seed: number;
  line?: number; // width of a hair
  rough?: number; // how unevenly the hairs end
}

const flat = (q: number) => 80 - Math.abs(q) ** 6 * 1.2;
const dome = (y: number, height: number) => (q: number) => y - height * (1 - Math.sqrt(1 - q * q));

function makeHairs({hair, top, neck, belly, tip, end, count, seed, line = 1.1, rough = 1.2}: HairShape) {
  const random = sequence(seed),
    halfway = (q: number) => (top + end(q)) / 2;
  let tips = '';
  for (let i = 0; i <= 14; i++) {
    const q = 1 - i / 7;
    tips += `L${n(MIDDLE + q * tip)} ${n(end(q) - 0.6)}`;
  }
  const outline =
    `M${MIDDLE - neck} ${top}H${MIDDLE + neck}Q${n(MIDDLE + belly)} ${n(halfway(1))} ${n(MIDDLE + tip)} ${n(end(1))}${tips}` +
    `Q${n(MIDDLE - belly)} ${n(halfway(-1))} ${MIDDLE - neck} ${top}Z`;
  const lines = hair.tones.map(() => '');
  for (let i = 0; i < count; i++) {
    const q = -1 + (2 * (i + random() * 0.9)) / count,
      light = 0.5 - q * 0.42 + (random() - 0.5) * 0.9, // the light comes from the left
      tone = Math.max(0, Math.min(3, Math.floor(light * 4))),
      to = end(q) + (random() - 0.35) * rough * 2,
      start = random() < 0.5 ? 0 : random() * 0.5, // share of the length where the line starts
      from = top + start * (end(q) - top),
      bend = belly * (1 - start * 0.3) + tip * start * 0.3;
    lines[tone] +=
      `M${n(MIDDLE + q * (neck + (tip - neck) * start))} ${n(from)}` +
      `Q${n(MIDDLE + q * bend)} ${n((from + to) / 2)} ${n(MIDDLE + q * tip)} ${n(to)}`;
  }
  return {outline, lines, hair, line};
}

function Hairs({id, shape}: {id: string; shape: ReturnType<typeof makeHairs>}) {
  return (
    <>
      <path d={shape.outline} fill={shape.hair.fill} />
      <g fill="none" strokeWidth={shape.line} strokeLinecap="round">
        {shape.lines.map((d, i) => (
          <path key={i} d={d} stroke={shape.hair.tones[i]} />
        ))}
      </g>
      <path d={shape.outline} fill={url(id, 'shade')} />
    </>
  );
}

const Handle = ({id, d}: {id: string; d: string}) => <path d={d} fill={url(id, 'wood')} />;

/** A round handle, `a` wide at the top of the drawing and `b` at the ferrule. Half widths. */
const roundHandle = (a: number, b: number, y: number) =>
  `M${MIDDLE - a} 0H${MIDDLE + a}C${MIDDLE + a + 1} ${n(y * 0.5)} ${MIDDLE + b + 1.5} ${n(y * 0.6)} ${MIDDLE + b} ${y}` +
  `H${MIDDLE - b}C${MIDDLE - b - 1.5} ${n(y * 0.6)} ${MIDDLE - a - 1} ${n(y * 0.5)} ${MIDDLE - a} 0Z`;

/** A handle that widens to the width of a flat brush. */
const flatHandle = (a: number, b: number, y: number) =>
  `M${MIDDLE - a} 0H${MIDDLE + a}C${MIDDLE + a} 13 ${MIDDLE + b - 1} 11.5 ${MIDDLE + b} ${y - 5}V${y}` +
  `H${MIDDLE - b}V${y - 5}C${MIDDLE - b + 1} 11.5 ${MIDDLE - a} 13 ${MIDDLE - a} 0Z`;

interface FerruleShape {
  id: string;
  widths: [number, number]; // half widths at the top and the bottom
  from: number;
  to: number;
  grooves: number[];
  rivets?: number[];
}

function Ferrule({id, widths: [a, b], from, to, grooves, rivets = []}: FerruleShape) {
  return (
    <>
      <path d={`M${MIDDLE - a} ${from}H${MIDDLE + a}L${MIDDLE + b} ${to}H${MIDDLE - b}Z`} fill={url(id, 'steel')} />
      {grooves.map(y => {
        const half = a + ((b - a) * (y - from)) / (to - from),
          across = `H${n(MIDDLE + half)}`;
        return (
          <g key={y}>
            <path d={`M${n(MIDDLE - half)} ${y}${across}`} stroke={GROOVE} strokeOpacity="0.55" />
            <path d={`M${n(MIDDLE - half)} ${y + 1}${across}`} stroke="#fff" strokeOpacity="0.5" strokeWidth="0.8" />
          </g>
        );
      })}
      {rivets.map(x => (
        <g key={x}>
          <circle cx={x} cy={from + 8} r="1.3" fill="#59616a" />
          <circle cx={x - 0.4} cy={from + 7.6} r="0.6" fill="#fff" />
        </g>
      ))}
    </>
  );
}

/** `half` is half the width of the edge, `neck` half the width of the blade at its top, `top` the y of that top. */
function Knife({id, half, neck, top}: {id: string; half: number; neck: number; top: number}) {
  const [left, right] = [MIDDLE - half, MIDDLE + half];
  return (
    <>
      <Handle id={id} d="M30 0H42C43 9 42 15 40 20H32C30 15 29 9 30 0Z" />
      <path d="M32 18H40V24H32Z" fill={url(id, 'steel')} />
      <path d={`M34 24H38L38.5 ${top + 1}H33.5Z`} fill={url(id, 'steel')} />
      <path
        d={
          `M33.5 ${top - 4}H38.5Q${MIDDLE + neck} ${top - 3} ${MIDDLE + neck + 2} ${top + 3}L${right} 79Q${right} 80.5 ${right - 1.5} 80.5` +
          `H${left + 1.5}Q${left} 80.5 ${left} 79L${MIDDLE - neck - 2} ${top + 3}Q${MIDDLE - neck} ${top - 3} 33.5 ${top - 4}Z`
        }
        fill={url(id, 'blade')}
      />
      <path d={`M${left + 1} 79.6H${right - 1}`} stroke="#fff" strokeWidth="1.4" />
    </>
  );
}

/** A natural sponge has no handle. Its outline and its pores are uneven. */
function Sponge() {
  const random = sequence(29),
    outline =
      'M9 62C3 52 7 42 14 37C16 27 27 22 36 25C45 19 58 24 60 34C68 39 70 51 65 60C66 71 56 80 45 78C36 83 24 81 19 76C12 75 7 69 9 62Z',
    holes = Array.from({length: 46}, () => {
      const turn = random() * 2 * Math.PI,
        far = Math.sqrt(random()) * 0.88;
      return {x: 37 + Math.cos(turn) * far * 28, y: 52 + Math.sin(turn) * far * 26, r: 0.8 + random() ** 2 * 3.2, tilt: random() * 180};
    });
  return (
    <>
      <path d={outline} fill={SPONGE.body} />
      {holes.map(({x, y, r, tilt}, i) => (
        <g key={i} transform={`translate(${n(x)} ${n(y)}) rotate(${n(tilt)})`}>
          <ellipse cx="-0.5" cy="-0.6" rx={n(r + 0.9)} ry={n(r * 0.75 + 0.9)} fill={SPONGE.light} />
          <ellipse rx={n(r)} ry={n(r * 0.75)} fill={SPONGE.pore} />
        </g>
      ))}
      <path d={outline} fill="none" stroke={SPONGE.pore} strokeOpacity="0.5" />
    </>
  );
}

/** A cotton rag, bunched together, with a loose corner. */
function Rag() {
  const outline =
    'M12 77C5 69 12 60 10 50C9 42 17 40 19 33C23 24 31 29 36 26C43 20 50 27 54 32C62 34 60 43 64 49C69 56 62 62 66 70C67 79 57 77 50 80C42 83 36 77 29 80C22 83 17 81 12 77Z';
  return (
    <>
      <path d={outline} fill={CLOTH.body} />
      <path d="M36 26C43 20 50 27 54 32C62 34 60 43 64 49C54 50 47 43 36 26Z" fill={CLOTH.light} />
      <g fill="none" stroke={CLOTH.fold} strokeWidth="1.6" strokeLinecap="round">
        <path d="M36 27C30 40 18 48 21 72M36 27C36 42 30 56 34 76M36 27C46 42 44 58 49 77M36 27C46 44 55 50 64 49M19 34C22 40 19 46 14 55" />
      </g>
      <path d={outline} fill="none" stroke={CLOTH.fold} strokeWidth="1.4" />
    </>
  );
}

/** A broken stick of charcoal, worn at a slant where it draws. */
function Stick({id}: {id: string}) {
  return (
    <>
      <path d="M24 6L31 3L41 5L47 2L50 7L47 62L41 79Q38 82 34 80L25 66Z" fill={url(id, 'coal')} />
      <path d="M25 66L47 62L41 79Q38 82 34 80Z" fill="#1c1b1d" />
      <path d="M31 12L32 58M39 9L39.5 40M43 20L42.5 56" stroke="#a09da4" strokeOpacity="0.45" strokeWidth="1.2" strokeLinecap="round" />
    </>
  );
}

const HAIRS = {
  two: makeHairs({hair: WHITE, top: 40, neck: 30, belly: 31, tip: 32, end: flat, count: 120, seed: 11}),
  one: makeHairs({hair: WHITE, top: 41, neck: 16, belly: 16.5, tip: 17, end: flat, count: 64, seed: 23}),
  round: makeHairs({hair: WHITE, top: 42, neck: 14, belly: 22, tip: 19, end: dome(81, 15), count: 84, seed: 37}),
  fan: makeHairs({hair: HOG, top: 50, neck: 7, belly: 15, tip: 34, end: q => 81 - q * q * 17, count: 62, seed: 5, line: 1.3, rough: 1.8}),
  bflat: makeHairs({hair: HOG, top: 42, neck: 14, belly: 14.5, tip: 15, end: flat, count: 34, seed: 83, line: 1.7, rough: 1.8}),
  angled: makeHairs({hair: GOLD, top: 48, neck: 11.5, belly: 12, tip: 12.5, end: q => 73 + q * 8, count: 46, seed: 61, rough: 0.5}),
  fil: makeHairs({hair: BROWN, top: 46, neck: 9, belly: 13.5, tip: 10, end: dome(80, 11), count: 44, seed: 71}),
  point: makeHairs({hair: BROWN, top: 44, neck: 6.5, belly: 10, tip: 0.8, end: () => 82, count: 34, seed: 31, line: 0.9, rough: 0.5}),
  blend: makeHairs({hair: SOFT, top: 40, neck: 17, belly: 30, tip: 27, end: dome(81, 17), count: 130, seed: 53, line: 0.9, rough: 0.8}),
  rigger: makeHairs({hair: BROWN, top: 26, neck: 4.2, belly: 4.6, tip: 0.8, end: () => 83, count: 18, seed: 47, line: 0.9, rough: 0.5}),
  liner: makeHairs({hair: BROWN, top: 42, neck: 3.2, belly: 3.8, tip: 0.6, end: () => 82, count: 14, seed: 9, line: 0.9, rough: 0.5}),
};

type Drawing = (id: string) => ReactNode;
const DRAWINGS = {
  two: id => (
    <>
      <Handle id={id} d={flatHandle(7, 30, 27)} />
      <Hairs id={id} shape={HAIRS.two} />
      <Ferrule id={id} widths={[31, 31]} from={25} to={41} grooves={[28, 37]} rivets={[12, 28, 44, 60]} />
    </>
  ),
  one: id => (
    <>
      <Handle id={id} d={flatHandle(5, 16, 28)} />
      <Hairs id={id} shape={HAIRS.one} />
      <Ferrule id={id} widths={[17, 17]} from={26} to={42} grooves={[29, 38]} rivets={[26, 46]} />
    </>
  ),
  round: id => (
    <>
      <Handle id={id} d={roundHandle(5, 8, 26)} />
      <Hairs id={id} shape={HAIRS.round} />
      <Ferrule id={id} widths={[9, 15]} from={22} to={43} grooves={[27, 38]} />
    </>
  ),
  fan: id => (
    <>
      <Handle id={id} d={roundHandle(3.5, 4.5, 30)} />
      <Hairs id={id} shape={HAIRS.fan} />
      <Ferrule id={id} widths={[5, 8]} from={26} to={51} grooves={[31, 34]} />
    </>
  ),
  bflat: id => (
    <>
      <Handle id={id} d={roundHandle(4, 6.5, 27)} />
      <Hairs id={id} shape={HAIRS.bflat} />
      <Ferrule id={id} widths={[8, 15]} from={23} to={43} grooves={[28, 31]} />
    </>
  ),
  angled: id => (
    <>
      <Handle id={id} d={roundHandle(3.5, 6, 28)} />
      <Hairs id={id} shape={HAIRS.angled} />
      <Ferrule id={id} widths={[7, 12]} from={24} to={49} grooves={[29, 32]} />
    </>
  ),
  fil: id => (
    <>
      <Handle id={id} d={roundHandle(4, 6, 26)} />
      <Hairs id={id} shape={HAIRS.fil} />
      <Ferrule id={id} widths={[6, 10]} from={22} to={47} grooves={[27, 30]} />
    </>
  ),
  rigger: id => (
    <>
      <Handle id={id} d={roundHandle(3, 3.5, 12)} />
      <Hairs id={id} shape={HAIRS.rigger} />
      <Ferrule id={id} widths={[3.8, 4.8]} from={9} to={27} grooves={[13, 16]} />
    </>
  ),
  liner: id => (
    <>
      <Handle id={id} d={roundHandle(3, 3.5, 24)} />
      <Hairs id={id} shape={HAIRS.liner} />
      <Ferrule id={id} widths={[3.6, 3.8]} from={20} to={43} grooves={[24, 27]} />
    </>
  ),
  k10: id => <Knife id={id} half={25} neck={5} top={36} />,
  k5: id => <Knife id={id} half={13} neck={3.5} top={42} />,
  sponge: () => <Sponge />,
  rag: () => <Rag />,
  charcoal: id => <Stick id={id} />,
  blend: id => (
    <>
      <Handle id={id} d={roundHandle(5.5, 9, 24)} />
      <Hairs id={id} shape={HAIRS.blend} />
      <Ferrule id={id} widths={[11, 18]} from={20} to={41} grooves={[25, 36]} />
    </>
  ),
  k7: id => <Knife id={id} half={19} neck={4.2} top={39} />,
  k2: id => <Knife id={id} half={8} neck={2.6} top={48} />,
  point: id => (
    <>
      <Handle id={id} d={roundHandle(3.5, 5, 24)} />
      <Hairs id={id} shape={HAIRS.point} />
      <Ferrule id={id} widths={[5, 7]} from={20} to={45} grooves={[25, 28]} />
    </>
  ),
} satisfies Partial<Record<ToolId, Drawing>>;

/** The other sizes of a brush: the same drawing, this much as wide. */
const NARROWED: Record<Exclude<ToolId, keyof typeof DRAWINGS>, [of: keyof typeof DRAWINGS, share: number]> = {
  mid: ['two', 0.76],
  blends: ['blend', 0.68],
  fan3: ['fan', 0.64],
  roundh: ['round', 0.56],
  fil10: ['fil', 1.5],
  fil2: ['fil', 0.56],
  bflat6: ['bflat', 0.7],
  bflat2: ['bflat', 0.42],
  angleds: ['angled', 0.55],
  liner6: ['liner', 1.6],
  sponges: ['sponge', 0.62],
};
function draw(tool: ToolId, id: string) {
  if (tool in DRAWINGS) return DRAWINGS[tool as keyof typeof DRAWINGS](id);
  const [of, share] = NARROWED[tool as keyof typeof NARROWED],
    down = of === 'sponge' ? share : 1; // a sponge has no handle that must reach the top
  return <g transform={`translate(${n(MIDDLE * (1 - share))} ${n(80 * (1 - down))}) scale(${share} ${down})`}>{DRAWINGS[of](id)}</g>;
}

const stops = (shades: Shades) => shades.map(([at, colour]) => <stop key={at} offset={at} stopColor={colour} />);

export function ToolIcon({id: tool}: {id: ToolId}) {
  const id = `icon${useId().replace(/\W/g, '')}`;
  return (
    <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} aria-hidden="true">
      <defs>
        <linearGradient id={`${id}-wood`}>{stops(WOOD)}</linearGradient>
        <linearGradient id={`${id}-steel`}>{stops(STEEL)}</linearGradient>
        <linearGradient id={`${id}-coal`}>{stops(COAL)}</linearGradient>
        <linearGradient id={`${id}-blade`} x2="1" y2="0.35">
          {stops(BLADE)}
        </linearGradient>
        <linearGradient id={`${id}-shade`} x2="0" y2="1">
          <stop offset="0" stopColor="#2a1808" stopOpacity="0.55" />
          <stop offset="0.3" stopColor="#2a1808" stopOpacity="0" />
        </linearGradient>
      </defs>
      {draw(tool, id)}
    </svg>
  );
}
