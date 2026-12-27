import type {ToolPart} from '../data/hold.ts';
import {TOOLS, type Tool} from '../data/tools.ts';
import {cssColour, EDGE_DEPTH, handleWidth, inBulk, isStick, MEDIUM_PART, PARTS, type Brush} from '../engine/index.ts';
import type {BrushInUse} from '../studio/studio.ts';
import {BLADE, CLOTH, COAL, GROOVE, SPONGE, STEEL, WOOD, type Shades} from './tool-colours.ts';

/** A drawing cleared and ready, with its size in CSS px. */
interface Sheet {
  g: CanvasRenderingContext2D;
  w: number;
  h: number;
}

const HAIR = [226, 208, 170],
  HAIR_EDGE = '#857a63',
  PAINT_EDGE = '#5c5c5f', // --paint-edge in css/tokens.css: paint in the colour of the background shows by its edge
  EDGE = 0.7, // px around paint
  MARK = '#1c1c1e', // --ink in css/tokens.css
  SCALE = '#1c1c1e59';
const STICK_LEAN = 0.5, // radians that a stick of charcoal leans when it draws with its tip
  CORNER_TILT = 0.24, // radians the brush leans when only a corner touches
  LARGEST = Math.max(...Object.values(TOOLS).map(t => t.width)), // px on the canvas
  MAGNIFY = 2.4; // narrow tools are drawn at most this much larger than the wide ones, so that they can be seen

/** Makes a canvas element's pixels match the screen, and clears it. Sizes are then in CSS px. */
export function prepare(element: HTMLCanvasElement): Sheet {
  const ratio = Math.min(3, devicePixelRatio || 1),
    w = element.clientWidth,
    h = element.clientHeight;
  if (element.width !== Math.round(w * ratio) || element.height !== Math.round(h * ratio)) {
    element.width = Math.round(w * ratio);
    element.height = Math.round(h * ratio);
  }
  const g = element.getContext('2d')!;
  g.setTransform(ratio, 0, 0, ratio, 0, 0);
  g.clearRect(0, 0, w, h);
  return {g, w, h};
}

const bristleColour = (brush: Brush, i: number) =>
  cssColour(inBulk(brush.colour.subarray(i * 3, i * 3 + 3), brush.parts[i * PARTS.length + MEDIUM_PART]));

const backToFront = new WeakMap<Brush, number[]>(); // the order to draw each brush's bristles in
function drawOrder(brush: Brush) {
  let order = backToFront.get(brush);
  if (!order) backToFront.set(brush, (order = Array.from(brush.u.keys()).sort((a, b) => brush.v[a] - brush.v[b])));
  return order;
}

const magnify = (tool: Tool, room: number) => Math.min(room / tool.width, (room / LARGEST) * MAGNIFY);

/* The brush from the side, bristle by bristle: each one shows its own colour, how much paint it holds (how far up the
   colour goes) and whether it touches the canvas at this pressure. */
export function drawBrush({g, w, h}: Sheet, {brush, press, part}: BrushInUse, {lineAt = h - 12} = {}) {
  const T = brush.tool,
    k = magnify(T, w * 0.74),
    flat = part === 'edge',
    across = flat ? brush.v : brush.u,
    half = Math.max(2.5, ((flat ? T.depth : T.width) / 2) * k);
  g.save();
  g.lineCap = 'round';
  g.strokeStyle = MARK;
  g.lineWidth = 1.5;
  g.beginPath();
  g.moveTo(w * 0.06, lineAt + 1.5);
  g.lineTo(w * 0.94, lineAt + 1.5);
  g.stroke();
  if (part === 'corner' && !isStick(brush.id)) {
    g.translate(w / 2 + half * 0.7, lineAt);
    g.rotate(CORNER_TILT);
    g.translate(-w / 2 - half * 0.7, -lineAt);
  }
  const draw = {
    knife: drawKnife,
    stick: drawStick,
    sponge: drawSponge,
    cloth: drawCloth,
    flat: drawBristles,
    oval: drawBristles,
    fan: drawBristles,
  }[T.shape];
  (part === 'handle' ? drawHandle : draw)(g, {brush, press, part, across, half, w, h, lineAt});
  g.restore();
}

interface SideView {
  brush: Brush;
  press: number;
  part: ToolPart;
  across: Float32Array; // where each bristle is, seen from this side
  half: number; // half the width of the tool, px
  w: number;
  h: number;
  lineAt: number; // the canvas
}

/** A fill that goes from one x to another through the shades of a material. */
function material(g: CanvasRenderingContext2D, from: number, to: number, shades: Shades) {
  const fill = g.createLinearGradient(from, 0, to, 0);
  for (const [at, colour] of shades) fill.addColorStop(at, colour);
  return fill;
}

function drawBristles(g: CanvasRenderingContext2D, {brush, press, part, across, half, w, h, lineAt}: SideView) {
  const T = brush.tool,
    middle = w / 2,
    length = h * (T.shape === 'fan' ? 0.36 : 0.4),
    ferrule = lineAt - length * (1 - 0.3 * press),
    neck = T.shape === 'fan' ? half * 0.24 : half * 0.94,
    [share, most] = T.shape === 'oval' ? [0.48, 15] : [0.34, 9],
    handle = Math.max(2.5, Math.min(half * share, most)),
    top = ferrule - h * 0.16,
    metal = Math.max(neck * (T.shape === 'oval' ? 0.6 : 0.9), handle), // half the width of the ferrule at its top
    start = -h * 0.2;
  // the handle: on a flat brush it widens to the ferrule
  const shoulder = T.shape === 'flat' ? metal : handle;
  g.fillStyle = material(g, middle - shoulder, middle + shoulder, WOOD);
  g.beginPath();
  g.moveTo(middle - handle * 0.8, start);
  g.lineTo(middle + handle * 0.8, start);
  g.lineTo(middle + handle, top - h * 0.16);
  g.bezierCurveTo(middle + handle, top - h * 0.08, middle + shoulder, top - h * 0.1, middle + shoulder, top + 1);
  g.lineTo(middle - shoulder, top + 1);
  g.bezierCurveTo(middle - shoulder, top - h * 0.1, middle - handle, top - h * 0.08, middle - handle, top - h * 0.16);
  g.fill();

  const thick = Math.max(1, Math.min(2.4, ((half * 2) / Math.sqrt(T.bristles)) * 0.5)),
    hairs: Path2D[] = [],
    painted = new Map<number, Path2D>();
  for (const i of drawOrder(brush)) {
    const q = across[i] / (part === 'edge' ? T.depth / 2 || 1 : T.width / 2),
      down = brush.touches(i, press, part),
      from = middle + q * neck,
      splay = 1 + (down ? press * 0.22 : 0),
      to = middle + q * half * splay + (down ? Math.sign(q) * press * 2 : 0),
      end = down ? lineAt : lineAt - 3 - (brush.reach[i] - press) * 9 - (part === 'corner' ? 2 : 0),
      load = Math.min(1, brush.load[i]),
      bendX = from + (to - from) * 0.45,
      bendY = ferrule + (end - ferrule) * 0.6;
    hairs[i] = new Path2D();
    hairs[i].moveTo(from, ferrule - 2);
    hairs[i].quadraticCurveTo(bendX, bendY, to, end);
    if (load < 0.02) continue;
    // paint reaches further up a bristle that holds more
    const up = 1 - (0.14 + 0.72 * load),
      paint = new Path2D();
    paint.moveTo(
      (1 - up) ** 2 * from + 2 * up * (1 - up) * bendX + up * up * to,
      (1 - up) ** 2 * ferrule + 2 * up * (1 - up) * bendY + up * up * end,
    );
    paint.quadraticCurveTo(bendX + (to - bendX) * up, bendY + (end - bendY) * up, to, end);
    painted.set(i, paint);
  }
  // all the edges first, so that they show only around the brush and in the gaps
  g.lineWidth = thick + EDGE * 2;
  g.strokeStyle = HAIR_EDGE;
  for (const hair of Object.values(hairs)) g.stroke(hair);
  g.strokeStyle = PAINT_EDGE;
  for (const paint of painted.values()) g.stroke(paint);
  g.lineWidth = thick;
  for (const i of drawOrder(brush)) {
    const shade = 0.8 + 0.2 * brush.uneven[i],
      paint = painted.get(i);
    g.strokeStyle = `rgb(${HAIR.map(v => Math.round(v * shade * 0.92)).join()})`;
    g.stroke(hairs[i]);
    if (!paint) continue;
    g.strokeStyle = bristleColour(brush, i);
    g.stroke(paint);
  }
  // the ferrule, over the start of the bristles
  g.fillStyle = material(g, middle - neck, middle + neck, STEEL);
  g.beginPath();
  g.moveTo(middle - metal, top);
  g.lineTo(middle + metal, top);
  g.lineTo(middle + neck + 1, ferrule);
  g.lineTo(middle - neck - 1, ferrule);
  g.fill();
  g.lineCap = 'butt';
  g.lineWidth = 1;
  for (const at of [0.2, 0.75]) {
    const y = top + (ferrule - top) * at,
      side = metal + (neck + 1 - metal) * at;
    for (const [colour, lower] of [
      [GROOVE, 0],
      ['#ffffff80', 1],
    ] as const) {
      g.strokeStyle = colour;
      g.beginPath();
      g.moveTo(middle - side, y + lower);
      g.lineTo(middle + side, y + lower);
      g.stroke();
    }
  }
}

/** The sponge, cut through: its raised parts are the points that hold paint. */
function drawSponge(g: CanvasRenderingContext2D, {brush, press, part, across, half, h, w, lineAt}: SideView) {
  const middle = w / 2,
    high = h * 0.5 * (1 - 0.25 * press),
    top = lineAt - high,
    wide = half * (1 + 0.08 * press),
    size = (brush.tool.radius * half * 2) / brush.tool.width;
  g.fillStyle = SPONGE.body;
  g.beginPath();
  g.moveTo(middle - wide * 0.94, lineAt - 5);
  g.bezierCurveTo(middle - wide * 1.15, top + high * 0.3, middle - wide * 0.7, top - 2, middle - wide * 0.3, top + 3);
  g.bezierCurveTo(middle, top - 7, middle + wide * 0.4, top - 3, middle + wide * 0.62, top + 5);
  g.bezierCurveTo(middle + wide * 1.1, top + high * 0.2, middle + wide * 1.1, lineAt - high * 0.4, middle + wide * 0.94, lineAt - 5);
  g.fill();
  for (let i = 0; i < brush.load.length; i++) {
    // the points at the front hold paint, and the rest show the inside
    const x = middle + (across[i] / ((part === 'edge' ? brush.tool.depth : brush.tool.width) / 2)) * wide * 0.92;
    if (i % 4 === 0) {
      const y = top + high * (0.18 + 0.6 * ((brush.uneven[i] * 7.3) % 1));
      g.fillStyle = i % 8 ? SPONGE.pore : SPONGE.light;
      g.beginPath();
      g.ellipse(middle + (x - middle) * 0.9, y, size * 0.9, size * 0.6, 0, 0, 7);
      g.fill();
    }
  }
  // the edges first, so that they show only around the paint
  g.lineCap = 'round';
  for (const edge of [EDGE, 0])
    for (const i of drawOrder(brush)) {
      const load = Math.min(1, brush.load[i]),
        painted = load >= 0.02;
      if (edge && !painted) continue;
      const q = across[i] / ((part === 'edge' ? brush.tool.depth : brush.tool.width) / 2),
        x = middle + q * wide * 0.9,
        end = brush.touches(i, press, part) ? lineAt : lineAt - 2 - (brush.reach[i] - press) * 8,
        up = 4 + load * high * 0.3 * (1 - 0.7 * q * q); // less paint towards the sides, where the sponge is round
      g.strokeStyle = edge ? PAINT_EDGE : painted ? bristleColour(brush, i) : SPONGE.light;
      g.lineWidth = Math.max(1.5, size) + edge * 2;
      g.beginPath();
      g.moveTo(x, end - up);
      g.lineTo(x, end);
      g.stroke();
    }
}

/** The rag, bunched in the hand. Pressure flattens it. */
function drawCloth(g: CanvasRenderingContext2D, {press, half, w, h, lineAt}: SideView) {
  const middle = w / 2,
    high = h * 0.52 * (1 - 0.25 * press),
    top = lineAt - high,
    wide = half * (0.94 + 0.12 * press),
    at = (x: number, y: number) => [middle + x * wide, top + y * high] as const;
  g.beginPath();
  g.moveTo(...at(-0.94, 1));
  g.bezierCurveTo(...at(-1.12, 0.6), ...at(-0.72, 0.4), ...at(-0.6, 0.12));
  g.bezierCurveTo(...at(-0.45, -0.12), ...at(-0.25, 0.1), ...at(-0.1, 0));
  g.bezierCurveTo(...at(0.12, -0.16), ...at(0.3, 0.06), ...at(0.52, 0.02));
  g.bezierCurveTo(...at(0.85, 0.14), ...at(0.76, 0.5), ...at(0.94, 1));
  g.closePath();
  g.fillStyle = CLOTH.body;
  g.fill();
  g.strokeStyle = CLOTH.fold;
  g.lineWidth = 1.2;
  g.stroke();
  // folds, from the hand down to the canvas
  for (const [from, bend, to] of [
    [-0.42, -0.7, -0.66],
    [-0.2, -0.3, -0.3],
    [0.06, 0.12, 0.02],
    [0.28, 0.2, 0.36],
    [0.5, 0.68, 0.66],
  ])
    for (const [colour, aside] of [
      [CLOTH.fold, 0],
      [CLOTH.light, 2],
    ] as const) {
      g.strokeStyle = colour;
      g.beginPath();
      g.moveTo(at(from, 0)[0] + aside, at(0, 0.14)[1]);
      g.quadraticCurveTo(at(bend, 0)[0] + aside, at(0, 0.5)[1], at(to, 0)[0] + aside, at(0, 0.94)[1]);
      g.stroke();
    }
}

/** The end of the brush's handle, held at an angle. */
function drawHandle(g: CanvasRenderingContext2D, {brush, press, w, h, lineAt}: SideView) {
  const thick = Math.min(handleWidth(brush.tool) * 1.25, h * 0.09), // half its width
    tip = thick * 0.42,
    long = h * 1.4;
  g.translate(w * 0.36, lineAt); // it leans to the right, where the scale of the pressure is
  g.rotate(0.3 + 0.12 * press);
  g.fillStyle = material(g, -thick, thick, WOOD);
  g.beginPath();
  g.moveTo(-tip, -tip);
  g.quadraticCurveTo(-tip, 0, 0, 0);
  g.quadraticCurveTo(tip, 0, tip, -tip);
  g.bezierCurveTo(thick * 0.6, -h * 0.2, thick, -h * 0.3, thick, -h * 0.5);
  g.lineTo(thick * 0.8, -long);
  g.lineTo(-thick * 0.8, -long);
  g.lineTo(-thick, -h * 0.5);
  g.bezierCurveTo(-thick, -h * 0.3, -thick * 0.6, -h * 0.2, -tip, -tip);
  g.fill();
}

/** A stick of charcoal: upright on its tip, or lying on its side. */
function drawStick(g: CanvasRenderingContext2D, {brush, part, half, w, h, lineAt}: SideView) {
  const middle = w / 2,
    thick = Math.max(5, (half * brush.tool.depth) / brush.tool.width);
  g.save();
  g.translate(middle, lineAt);
  if (part === 'corner') {
    g.rotate(STICK_LEAN);
    g.fillStyle = material(g, -thick, thick, COAL);
    g.beginPath();
    g.moveTo(-thick, -h * 0.75);
    g.lineTo(thick * 0.3, -h * 0.8);
    g.lineTo(thick, -h * 0.74);
    g.lineTo(thick, -thick * 1.6);
    g.quadraticCurveTo(thick * 0.5, 0, 0, 0);
    g.quadraticCurveTo(-thick, -thick * 0.4, -thick, -thick * 1.2);
  } else {
    const fill = g.createLinearGradient(0, -thick * 2, 0, 0);
    for (const [at, colour] of COAL) fill.addColorStop(at, colour);
    g.fillStyle = fill;
    g.beginPath();
    g.roundRect(-half, -thick * 2, half * 2, thick * 2, thick * 0.4);
  }
  g.fill();
  g.restore();
}

function drawKnife(g: CanvasRenderingContext2D, {brush, press, half, w, h, lineAt}: SideView) {
  const middle = w / 2,
    y = lineAt - 1,
    top = y - h * 0.42 * (1 - 0.2 * press);
  const neck = half * 0.2 + 2,
    collar = top - h * 0.18,
    start = -h * 0.2;
  // the handle, the collar and the stem
  g.fillStyle = material(g, middle - 8, middle + 8, WOOD);
  g.beginPath();
  g.moveTo(middle - 7, start);
  g.lineTo(middle + 7, start);
  g.quadraticCurveTo(middle + 9, collar - h * 0.12, middle + 5, collar);
  g.lineTo(middle - 5, collar);
  g.quadraticCurveTo(middle - 9, collar - h * 0.12, middle - 7, start);
  g.fill();
  g.fillStyle = material(g, middle - 5, middle + 5, STEEL);
  g.fillRect(middle - 5, collar - 2, 10, h * 0.05);
  g.fillRect(middle - 2.5, collar, 5, top - collar + 2);
  // the blade
  g.fillStyle = material(g, middle - half, middle + half, BLADE);
  g.beginPath();
  g.moveTo(middle - 2.5, top - 3);
  g.lineTo(middle + 2.5, top - 3);
  g.quadraticCurveTo(middle + neck, top - 2, middle + neck + 1, top + 4);
  g.lineTo(middle + half, y);
  g.lineTo(middle - half, y);
  g.lineTo(middle - neck - 1, top + 4);
  g.quadraticCurveTo(middle - neck, top - 2, middle - 2.5, top - 3);
  g.fill();
  const n = brush.load.length,
    step = (half * 2) / n;
  for (const edge of [EDGE, 0])
    for (let i = 0; i < n; i++) {
      if (brush.load[i] < 0.02) continue;
      const high = 3 + Math.min(1.2, brush.load[i]) * h * 0.17;
      g.fillStyle = edge ? PAINT_EDGE : bristleColour(brush, i);
      g.fillRect(middle - half + i * step - edge, y - high - edge, step + 0.6 + edge * 2, high + edge);
    }
}

/* The pressure as a scale beside the brush: a mark for the pressure now, and a band for what the step asks. */
export function drawPressure({g, w, h}: Sheet, {press}: BrushInUse, range: [number, number] | undefined, colour: string) {
  const x = w - 7,
    y = (v: number) => h - 16 - v * (h - 32);
  g.lineCap = 'round';
  g.strokeStyle = SCALE;
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(x, y(0));
  g.lineTo(x, y(1));
  g.stroke();
  if (range) {
    g.strokeStyle = colour;
    g.lineWidth = 7;
    g.beginPath();
    g.moveTo(x, y(range[0]));
    g.lineTo(x, y(range[1]));
    g.stroke();
  }
  g.fillStyle = MARK;
  g.beginPath();
  g.arc(x, y(press), 5, 0, 7);
  g.fill();
}

/* The contact area from above: where each bristle meets the canvas, turned to the brush angle. Bristles that touch are
   drawn in their own colour, and the rest as faint marks. */
export function drawContact(
  {g, w, h}: Sheet,
  {brush, press, part, angle}: BrushInUse,
  {fixed, target = null, colour}: {fixed: boolean; target?: number | null; colour: string},
) {
  const T = brush.tool,
    radius = Math.min(w, h) / 2 - 9,
    k = magnify(T, radius * 1.72);
  if (radius <= 0) return; // no room
  g.save();
  g.translate(w / 2, h / 2);
  // the ring to turn the brush by
  g.strokeStyle = SCALE;
  g.lineWidth = 1.5;
  g.beginPath();
  g.arc(0, 0, radius, 0, 7);
  g.stroke();
  if (target != null) {
    // the angle that the step asks for, at both ends of the brush
    g.strokeStyle = colour;
    g.lineWidth = 7;
    g.lineCap = 'round';
    for (const end of [0, Math.PI]) {
      g.beginPath();
      g.arc(0, 0, radius, target + end - 0.2, target + end + 0.2);
      g.stroke();
    }
  }
  g.rotate(angle);
  g.fillStyle = fixed ? MARK : `${MARK}88`;
  g.beginPath();
  g.arc(radius, 0, 6, 0, 7);
  g.arc(-radius, 0, 3, 0, 7);
  g.fill();
  if (part === 'handle') {
    // its end is one round point
    g.fillStyle = GROOVE;
    g.beginPath();
    g.arc(0, 0, Math.max(2, (handleWidth(T) / 2) * k), 0, 7);
    g.fill();
    g.restore();
    return;
  }
  const bare = T.shape === 'cloth' ? CLOTH.body : `rgb(${HAIR.join()})`;
  const dot = Math.max(1.3, Math.min(3, T.radius * k * 0.7));
  const spot = (i: number, size: number) => {
    g.beginPath();
    g.arc(brush.u[i] * k, brush.v[i] * k * (part === 'edge' ? EDGE_DEPTH : 1), size, 0, 7);
    g.fill();
  };
  const all = Array.from(brush.u.keys()),
    down = all.filter(i => brush.touches(i, press, part));
  g.fillStyle = `${MARK}24`;
  for (const i of all) if (!down.includes(i)) spot(i, dot);
  // all the edges first, so that they show only around the contact area and in its gaps
  g.fillStyle = PAINT_EDGE;
  for (const i of down) spot(i, dot + EDGE);
  for (const i of down) {
    g.fillStyle = brush.load[i] > 0.02 ? bristleColour(brush, i) : bare;
    spot(i, dot);
  }
  g.restore();
}
