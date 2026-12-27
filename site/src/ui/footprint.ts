import type {ToolPart} from '../data/hold.ts';
import {TOOLS, type ToolId} from '../data/tools.ts';
import {handleWidth, isStick} from '../engine/index.ts';

/** A tool on a surface. */
export interface ToolPlace {
  x: number;
  y: number;
  angle: number;
  tool: ToolId;
  part: ToolPart;
}

/** Makes the outline of the part of a tool that touches the current path, around 0, 0. */
export function footprint(g: CanvasRenderingContext2D, tool: ToolId, part: ToolPart) {
  const T = TOOLS[tool],
    tip = isStick(tool) && part === 'corner',
    w = tip ? T.depth : T.width * (part === 'corner' ? 0.35 : 1),
    full = Math.max(T.depth, 5),
    d = part === 'edge' ? Math.max(4, full * 0.25) : full;
  g.beginPath();
  if (part === 'handle') g.arc(0, 0, handleWidth(T) / 2 + 1, 0, 7);
  else if (tip || T.shape === 'oval' || T.shape === 'sponge' || T.shape === 'cloth') g.ellipse(0, 0, w / 2 + 1, d / 2 + 1, 0, 0, 7);
  else if (T.shape === 'fan' && part !== 'corner') {
    g.moveTo(-w / 2, 11);
    g.quadraticCurveTo(0, -20, w / 2, 11);
    g.quadraticCurveTo(0, -6, -w / 2, 11);
  } else g.rect(-w / 2, -d / 2, w, d);
}
