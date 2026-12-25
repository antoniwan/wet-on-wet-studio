import {cssColour, isKnife, LIQUID, PAINTS, TOOLS} from '../engine/index.js';
import {$, NO_PAINT, onButton, press} from './dom.js';
import {toolIcon} from './icons.js';

const CLEAN = 0.015,
  NEARLY_EMPTY = 0.2,
  THINNED = 0.35;
export const TOOL_ORDER = Object.keys(TOOLS);

/* Brushes, how they are held, the paint tubes, and the strip that shows what is on the brush. */
export function toolPanel(studio, stage) {
  const {hand} = studio;
  const degrees = () => Math.round((hand.angle * 180) / Math.PI);

  $('tools').innerHTML = TOOL_ORDER.map(
    (id, i) => `<button data-t="${id}" title="Key ${i + 1}">${toolIcon(id)}${TOOLS[id].name}</button>`,
  ).join('');
  $('tubes').innerHTML = Object.entries({
    ...PAINTS,
    [LIQUID]: {name: 'Liquid white (thins paint)', hex: 'linear-gradient(#fff 60%,#cfe3f2)'},
  })
    .map(([key, {name, hex}]) => `<button data-c="${key}"><i style="background:${hex}"></i>${name}</button>`)
    .join('');

  onButton($('tools'), b => hand.pick(b.dataset.t));
  onButton($('tubes'), b => hand.dip(b.dataset.c));
  onButton($('part'), b => hand.hold(b.dataset.p));
  $('wash').onclick = () => studio.wash();
  $('re').onclick = () => hand.reload();
  $('scrape').onclick = () => {
    studio.palette.squeeze();
    stage.refresh();
  };
  $('press').value = hand.pressure * 100;
  $('press').oninput = () => hand.press($('press').value / 100);
  $('turn').oninput = () => hand.turn(($('turn').value * Math.PI) / 180);
  $('auto').onclick = () => hand.turn(hand.angle == null ? 0 : null);

  hand.subscribe(controls);
  controls();

  function controls() {
    const auto = hand.angle == null;
    press($('tools'), b => b.dataset.t === hand.tool);
    press($('part'), b => b.dataset.p === hand.part);
    $('part').querySelector('[data-p=edge]').disabled = isKnife(hand.tool);
    $('auto').textContent = auto ? 'Angle: auto' : `Angle: ${degrees()}°`;
    $('auto').title = !auto
      ? 'Set the angle automatically'
      : `The brush ${TOOLS[hand.tool].follow ? 'follows your hand' : 'stays level'}. Press to set the angle yourself.`;
    $('turn').hidden = auto;
    $('turn').value = auto ? 0 : degrees();
    held();
  }

  /** What is on the brush. Changes with every contact, so the stage calls it on each frame. */
  function held() {
    const level = hand.brush.level(),
      colour = hand.brush.averageColour();
    $('dot').style.background = colour && level > CLEAN ? cssColour(colour) : NO_PAINT;
    $('heldn').textContent = hand.name;
    $('heldt').textContent =
      level < CLEAN ? 'Clean' : hand.brush.thin > THINNED ? 'Thinned paint' : level < NEARLY_EMPTY ? 'Almost empty' : 'Loaded';
    $('bar').firstElementChild.style.width = Math.min(100, level * 90) + '%';
    $('re').disabled = !hand.canReload;
  }
  return {held};
}
