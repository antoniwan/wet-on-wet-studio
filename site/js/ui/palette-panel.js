import {ABSORBANCE, strength} from '../engine/index.js';
import {PILES} from '../studio/palette.js';
import {$, onButton} from './dom.js';
import {mixInWords, partName} from './mix-view.js';

const STRONGEST = Math.max(...Object.values(ABSORBANCE).map(strength));
const HINT = 'Tap paint to load the brush. Drag to mix.';

/* The names on the palette, and what the paint under the pointer is mixed from. */
export function palettePanel(studio, stage) {
  const {palette} = studio,
    {surface} = palette;

  // the line under each name is as long as the paint is strong
  $('names').innerHTML = PILES.map(({key, x, y}) => {
    const name = partName(key),
      strong = strength(ABSORBANCE[key]) / STRONGEST;
    return `<button data-c="${key}" style="left:${(x / surface.width) * 100}%;top:${((y + 32) / surface.height) * 100}%" aria-label="Load ${name}">${name}<i style="width:${Math.round(6 + strong * 94)}%"></i></button>`;
  }).join('');
  onButton($('names'), b => {
    const {x, y} = PILES.find(p => p.key === b.dataset.c);
    used = true;
    studio.takePaint(x, y);
    stage.refresh();
  });
  $('scrape').onclick = () => {
    palette.reset();
    stage.refresh();
  };

  let shown = '',
    used = false; // the hint stays until the palette is used
  const onBrush = () => {
    const colour = studio.hand.brush.averageColour();
    return colour ? 'On the brush: ' + mixInWords({parts: studio.hand.brush.averageParts(), colour}) : 'The brush is clean.';
  };
  return {
    /** The palette has been used, so the hint is no longer needed. */
    use() {
      used = true;
    },
    /** Describes the paint under the pointer, or else on the brush. */
    describe() {
      const p = stage.pointer,
        paint = p?.surface === surface ? palette.at(...surface.locate(p.x, p.y).map(Math.round)) : null,
        text = paint ? mixInWords(paint) : used ? onBrush() : HINT;
      if (text !== shown) $('reading').textContent = shown = text;
    },
  };
}
