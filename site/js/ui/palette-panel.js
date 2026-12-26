import {ABSORBANCE, paintName, strength} from '../engine/index.js';
import {PILES} from '../studio/palette.js';
import {$, onButton} from './dom.js';
import {mixInWords} from './mix-view.js';

const STRONGEST = Math.max(...Object.values(ABSORBANCE).map(strength));
const HINT = 'Tap paint to load the brush. Drag to mix.';

/* The names on the palette, and what the paint under the pointer is mixed from. */
export function palettePanel(studio, stage) {
  const {palette} = studio,
    {surface} = palette;

  // the line under each name is as long as the paint is strong
  $('names').innerHTML = PILES.map(({key, x, y}) => {
    const name = paintName(key),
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
    if (palette.canRestore) palette.restore();
    else palette.reset();
    stage.refresh();
  };
  const toggleValues = () => {
    const on = document.body.classList.toggle('values');
    $('values').setAttribute('aria-pressed', on);
  };
  $('values').onclick = toggleValues;
  $('own').onclick = () => {
    const {hand} = studio;
    hand.setMixing(!hand.mixing);
    if (hand.kit && !studio.player.playing) hand.take(hand.kit);
    studio.say(hand.mixing ? 'Mix the colour of the step on the palette. Wash the brush yourself.' : 'The step loads its mix for you.');
  };
  const mixing = () => {
    $('own').setAttribute('aria-pressed', studio.hand.mixing);
    $('own').disabled = !studio.course.step;
  };
  studio.hand.subscribe(mixing);
  studio.course.subscribe(mixing);
  mixing();

  let shown = '',
    used = false; // the hint stays until the palette is used
  const onBrush = () => {
    const colour = studio.hand.brush.averageColour();
    return colour ? 'On the brush: ' + mixInWords({parts: studio.hand.brush.averageParts(), colour}) : 'The brush is clean.';
  };
  return {
    toggleValues,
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
      $('palbox').classList.toggle('used', used);
      const label = palette.canRestore ? 'Restore palette' : 'Reset palette';
      if ($('scrape').textContent !== label) $('scrape').textContent = label;
    },
  };
}
