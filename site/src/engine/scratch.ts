import {PARTS} from './colour.ts';
import type {Surface} from './surface.ts';

const COUNT = PARTS.length;
const RIDGE = 1.8, // px: how wide the pushed paint lies around the point
  SOFT = 0.5, // px over which the wall of the groove rises
  BEHIND = 3, // how fast the paint left beside the point ends behind it
  LEAST = 0.0005, // less paint than this is not worth moving
  MOST = 4; // thickness that a ridge can reach. Saved paintings hold no more than 4.09
const meanParts = new Float32Array(COUNT); // working space

/** Pushes a blunt point into the wet paint: what was under it now lies around it. Along a stroke, the next contact pushes
    the paint in front on to the sides, which leaves a groove between two ridges. Dry paint stays.
    @param radius of the point at full pressure, px
    @param move where the point goes next. No paint is left behind it, or it would fill the groove. Without it, paint goes all around */
export function scratch(surface: Surface, x: number, y: number, radius: number, press: number, move?: readonly [number, number]) {
  const {density, columns, rows, thick, colour, medium, parts} = surface,
    deep = 0.5 + 0.5 * press, // share of the paint that one contact pushes aside
    inner = radius * (0.5 + 0.5 * press),
    outer = inner + RIDGE,
    length = move ? Math.hypot(...move) || 1 : 1,
    [goesX, goesY] = move ? [move[0] / length, move[1] / length] : [0, 0],
    centreX = x * density + (density - 1) / 2,
    centreY = y * density + (density - 1) / 2,
    x0 = Math.max(0, Math.ceil(centreX - outer * density)),
    y0 = Math.max(0, Math.ceil(centreY - outer * density)),
    x1 = Math.min(columns - 1, Math.floor(centreX + outer * density)),
    y1 = Math.min(rows - 1, Math.floor(centreY + outer * density)),
    around: [pixel: number, weight: number][] = [];
  let moved = 0,
    red = 0,
    green = 0,
    blue = 0,
    clear = 0,
    room = 0;
  meanParts.fill(0);
  for (let row = y0; row <= y1; row++)
    for (let column = x0; column <= x1; column++) {
      const p = row * columns + column,
        far = Math.hypot(column - centreX, row - centreY) / density;
      if (far >= outer) continue;
      if (far >= inner) {
        const ahead = ((column - centreX) * goesX + (row - centreY) * goesY) / (far * density),
          weight = Math.sin((Math.PI * (outer - far)) / RIDGE) * Math.min(1, 1 + ahead * BEHIND);
        if (weight <= 0) continue;
        around.push([p, weight]);
        room += weight;
        continue;
      }
      const taken = thick[p] * deep * Math.min(1, (inner - far) / SOFT);
      moved += taken;
      red += colour[p * 3] * taken;
      green += colour[p * 3 + 1] * taken;
      blue += colour[p * 3 + 2] * taken;
      if (medium) clear += medium[p] * taken;
      if (parts) for (let c = 0; c < COUNT; c++) meanParts[c] += parts[p * COUNT + c] * taken;
      thick[p] -= taken;
    }
  if (moved < LEAST) return;
  for (const [p, weight] of around) {
    const more = (moved * weight) / room,
      share = more / (thick[p] + more + 1e-9),
      j = p * 3;
    colour[j] += (red / moved - colour[j]) * share;
    colour[j + 1] += (green / moved - colour[j + 1]) * share;
    colour[j + 2] += (blue / moved - colour[j + 2]) * share;
    if (medium) medium[p] += (clear / moved - medium[p]) * share;
    if (parts) for (let c = 0, o = p * COUNT; c < COUNT; c++, o++) parts[o] += (meanParts[c] / moved - parts[o]) * share;
    thick[p] = Math.max(thick[p], Math.min(MOST, thick[p] + more));
  }
  surface.mark(x - outer - 1, y - outer - 1, x + outer + 1, y + outer + 1);
}
