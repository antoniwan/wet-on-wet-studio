import type {ToolPart} from '../data/hold.ts';
import {TOOLS, type Tool} from '../data/tools.ts';
import {cssColour, EDGE_DEPTH, isKnife, type Brush} from '../engine/index.ts';
import type {BrushInUse} from '../studio/studio.ts';

/** A drawing cleared and ready, with its size in CSS px. */
interface Sheet {
  g: CanvasRenderingContext2D;
  w: number;
  h: number;
}

const WOOD = '#b48255',
  WOOD_DARK = '#8a5f3a',
  STEEL = '#b9bec4',
  STEEL_DARK = '#83898f',
  BLADE = '#d3d8dc';
const HAIR = [226, 208, 170];
const CORNER_TILT = 0.24, // radians the brush leans when only a corner touches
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

const bristleColour = (brush: Brush, i: number) => cssColour(brush.colour.subarray(i * 3, i * 3 + 3));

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
  g.strokeStyle = '#e9e7e2';
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(w * 0.06, lineAt + 1.5);
  g.lineTo(w * 0.94, lineAt + 1.5);
  g.stroke();
  if (part === 'corner') {
    g.translate(w / 2 + half * 0.7, lineAt);
    g.rotate(CORNER_TILT);
    g.translate(-w / 2 - half * 0.7, -lineAt);
  }
  (isKnife(brush.id) ? drawKnife : drawBristles)(g, {brush, press, part, across, half, w, h, lineAt});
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

function drawBristles(g: CanvasRenderingContext2D, {brush, press, part, across, half, w, h, lineAt}: SideView) {
  const T = brush.tool,
    middle = w / 2,
    length = h * (T.shape === 'fan' ? 0.36 : 0.4),
    ferrule = lineAt - length * (1 - 0.3 * press),
    neck = T.shape === 'fan' ? half * 0.24 : half * 0.94,
    handle = Math.max(2.5, Math.min(half * 0.34, 9));
  // handle and ferrule
  g.fillStyle = WOOD;
  g.beginPath();
  g.moveTo(middle - handle * 0.7, -h * 0.2);
  g.lineTo(middle + handle * 0.7, -h * 0.2);
  g.lineTo(middle + handle, ferrule - h * 0.15);
  g.lineTo(middle - handle, ferrule - h * 0.15);
  g.fill();
  g.fillStyle = WOOD_DARK;
  g.fillRect(middle + handle * 0.35, -h * 0.2, handle * 0.5, ferrule - h * 0.15 + h * 0.2);

  g.lineWidth = Math.max(1, Math.min(2.4, ((half * 2) / Math.sqrt(T.bristles)) * 0.5));
  for (const i of drawOrder(brush)) {
    const q = across[i] / (part === 'edge' ? T.depth / 2 || 1 : T.width / 2),
      down = brush.touches(i, press, part),
      from = middle + q * neck,
      splay = 1 + (down ? press * 0.22 : 0),
      to = middle + q * half * splay + (down ? Math.sign(q) * press * 2 : 0),
      end = down ? lineAt : lineAt - 3 - (brush.reach[i] - press) * 9 - (part === 'corner' ? 2 : 0),
      load = Math.min(1, brush.load[i]),
      shade = 0.8 + 0.2 * brush.uneven[i];
    const bendX = from + (to - from) * 0.45,
      bendY = ferrule + (end - ferrule) * 0.6;
    g.strokeStyle = `rgb(${HAIR.map(v => Math.round(v * shade * 0.92)).join()})`;
    g.beginPath();
    g.moveTo(from, ferrule - 2);
    g.quadraticCurveTo(bendX, bendY, to, end);
    g.stroke();
    if (load < 0.02) continue;
    // paint reaches further up a bristle that holds more
    const up = 1 - (0.14 + 0.72 * load),
      x = (1 - up) ** 2 * from + 2 * up * (1 - up) * bendX + up * up * to,
      y = (1 - up) ** 2 * ferrule + 2 * up * (1 - up) * bendY + up * up * end;
    g.strokeStyle = bristleColour(brush, i);
    g.beginPath();
    g.moveTo(x, y);
    g.quadraticCurveTo(bendX + (to - bendX) * up, bendY + (end - bendY) * up, to, end);
    g.stroke();
  }
  const top = ferrule - h * 0.16,
    metal = g.createLinearGradient(middle - neck, 0, middle + neck, 0);
  metal.addColorStop(0, STEEL_DARK);
  metal.addColorStop(0.3, '#e3e6e9');
  metal.addColorStop(1, STEEL_DARK);
  g.fillStyle = metal;
  g.beginPath();
  g.moveTo(middle - Math.max(neck * 0.9, handle), top);
  g.lineTo(middle + Math.max(neck * 0.9, handle), top);
  g.lineTo(middle + neck + 1, ferrule);
  g.lineTo(middle - neck - 1, ferrule);
  g.fill();
}

function drawKnife(g: CanvasRenderingContext2D, {brush, press, half, w, h, lineAt}: SideView) {
  const middle = w / 2,
    y = lineAt - 1,
    top = y - h * 0.42 * (1 - 0.2 * press);
  g.fillStyle = WOOD;
  g.fillRect(middle - 6, -h * 0.2, 12, top);
  g.strokeStyle = STEEL;
  g.lineWidth = 4;
  g.beginPath();
  g.moveTo(middle, top - h * 0.2);
  g.lineTo(middle, top + 4);
  g.stroke();
  g.fillStyle = BLADE;
  g.beginPath();
  g.moveTo(middle - half * 0.3, top);
  g.lineTo(middle + half * 0.3, top);
  g.lineTo(middle + half, y);
  g.lineTo(middle - half, y);
  g.fill();
  const n = brush.load.length,
    step = (half * 2) / n;
  for (let i = 0; i < n; i++) {
    if (brush.load[i] < 0.02) continue;
    const high = 3 + Math.min(1.2, brush.load[i]) * h * 0.17;
    g.fillStyle = bristleColour(brush, i);
    g.fillRect(middle - half + i * step, y - high, step + 0.6, high);
  }
}

/* The pressure as a scale beside the brush: a mark for the pressure now, and a band for what the step asks. */
export function drawPressure({g, w, h}: Sheet, {press}: BrushInUse, range: [number, number] | undefined, colour: string) {
  const x = w - 7,
    y = (v: number) => h - 16 - v * (h - 32);
  g.lineCap = 'round';
  g.strokeStyle = '#ffffff55';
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
  g.fillStyle = '#fff';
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
  g.save();
  g.translate(w / 2, h / 2);
  // the ring to turn the brush by
  g.strokeStyle = '#ffffff55';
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
  g.fillStyle = fixed ? '#fff' : '#ffffff88';
  g.beginPath();
  g.arc(radius, 0, 6, 0, 7);
  g.arc(-radius, 0, 3, 0, 7);
  g.fill();
  const dot = Math.max(1.3, Math.min(3, T.radius * k * 0.7));
  for (const touching of [false, true])
    for (let i = 0; i < T.bristles; i++) {
      if (brush.touches(i, press, part) !== touching) continue;
      g.fillStyle = !touching ? '#ffffff2e' : brush.load[i] > 0.02 ? bristleColour(brush, i) : `rgb(${HAIR.join()})`;
      g.beginPath();
      g.arc(brush.u[i] * k, brush.v[i] * k * (part === 'edge' ? EDGE_DEPTH : 1), dot, 0, 7);
      g.fill();
    }
  g.restore();
}
