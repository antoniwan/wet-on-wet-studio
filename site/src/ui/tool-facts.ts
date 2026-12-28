import {CANVAS} from '../data/canvas.ts';
import type {Tool} from '../data/tools.ts';

/** What a tool does, in a few words. */
export function factsOf({width, run, follow, shape, deposit, tip}: Tool) {
  if (shape === 'stick') return 'Needs no paint. The tip draws lines, and the side covers a wide area.';
  const inches = width / CANVAS.inch,
    size = inches < 0.2 ? 'Fine point' : `${+inches.toFixed(1)} in wide`;
  const turns = follow ? 'Turns with the stroke.' : shape === 'sponge' || shape === 'cloth' ? 'Turns at every tap.' : 'Stays level.';
  if (!deposit) return `${size}. Takes wet paint off. ${turns}`;
  const pressure = tip === 'even' ? '' : ' More pressure makes a wider mark.';
  return `${size}. One load paints about ${Math.round(run / CANVAS.inch)} in. ${turns}${pressure}`;
}
