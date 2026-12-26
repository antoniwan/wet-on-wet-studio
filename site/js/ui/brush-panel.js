import {CANVAS} from '../data/canvas.js';
import {ANGLE, PRESSURE, TOOL_PARTS} from '../data/hold.js';
import {TOOLS} from '../data/tools.js';
import {isKnife} from '../engine/index.js';
import {drawBrush, drawContact, drawPressure, prepare} from './brush-drawing.js';
import {$, clamp, DEGREE, markPressed, onButton, percent} from './dom.js';
import {slider} from './drag-slider.js';
import {toolIcon} from './icons.js';
import {holdWords} from './kit-words.js';
import {compareView, mixInWords, mixView} from './mix-view.js';

const NEARLY_EMPTY = 0.2,
  THINNED = 0.35;
const ANGLE_SLACK = 15, // degrees off the angle asked for that still count as right
  DRAG = 130; // px to drag for the whole range of pressure

const clampPressure = v => clamp(Math.round(v * 100) / 100, PRESSURE);
/** The same angle within ANGLE.min and ANGLE.max. */
const halfTurn = v => ((((v + 90) % 180) + 180) % 180) - 90;

function stateOf(brush) {
  if (brush.clean) return 'Clean';
  const level = brush.level();
  const amount = percent(Math.min(1, level));
  return (brush.thin > THINNED ? 'Thinned paint, ' : level < NEARLY_EMPTY ? 'Almost empty, ' : 'Loaded, ') + amount;
}
function facts({width, run, follow}) {
  const inches = width / CANVAS.inch,
    size = inches < 0.2 ? 'Fine point' : `${+inches.toFixed(1)} in wide`;
  return `${size}. One load paints about ${Math.round(run / CANVAS.inch)} in. ${follow ? 'Turns with the stroke.' : 'Stays level.'}`;
}

/* The brush in use: drawn as it is now, with its paint, and set by dragging the drawings. */
export function brushPanel(studio) {
  const {hand, player} = studio;
  const aimColour = getComputedStyle(document.documentElement).getPropertyValue('--on').trim(); // what a step asks for
  const degrees = () => Math.round((hand.angle ?? 0) / DEGREE);
  /** What the step asks for, while its own tool is in hand. */
  const aim = () => (player.playing ? {} : (hand.kit?.hold ?? {}));

  $('tools').innerHTML = Object.keys(TOOLS)
    .map(
      (id, i) => `<button data-t="${id}" title="${TOOLS[id].name} (key ${i + 1})" aria-label="${TOOLS[id].name}">${toolIcon(id)}</button>`,
    )
    .join('');
  $('part').innerHTML = Object.entries(TOOL_PARTS)
    .map(([part, name]) => `<button data-p="${part}">${name}</button>`)
    .join('');
  onButton($('tools'), b => hand.pick(b.dataset.t));
  onButton($('part'), b => hand.hold(b.dataset.p));
  $('wash').onclick = () => studio.wash();
  $('re').onclick = () => hand.reload();
  $('auto').onclick = () => hand.turn(hand.angle == null ? 0 : null);

  const pressure = slider($('side'), {
    read: e => -e.clientY / DRAG,
    get: () => hand.pressure,
    set: v => hand.press(v),
    fit: clampPressure,
    step: PRESSURE.step,
    min: PRESSURE.min,
    max: PRESSURE.max,
    text: () => percent(hand.pressure),
    shown: v => Math.round(v * 100),
  });
  const angle = slider($('contact'), {
    read: e => {
      const r = $('contact').getBoundingClientRect();
      return Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2) / DEGREE;
    },
    get: degrees,
    set: v => hand.turn(v * DEGREE),
    fit: v => Math.round(halfTurn(v)),
    step: ANGLE.dragStep,
    min: ANGLE.min,
    max: ANGLE.max,
    text: () => (hand.angle == null ? 'Automatic' : `${degrees()} degrees`),
  });

  hand.subscribe(controls);
  player.subscribe(controls);
  controls();
  new ResizeObserver(draw).observe($('hand'));
  new ResizeObserver(draw).observe($('pBrush'));

  function controls() {
    markPressed($('tools'), b => b.dataset.t === hand.tool);
    markPressed($('part'), b => b.dataset.p === hand.part);
    $('part').querySelector('[data-p=edge]').disabled = isKnife(hand.tool);
    const {part, press: range, angle: asked} = aim();
    for (const b of $('part').children) b.classList.toggle('asked', b.dataset.p === part);
    $('part').classList.toggle('off', part != null && part !== hand.part);
    $('pressure').classList.toggle('off', range != null && (hand.pressure < range[0] - 0.01 || hand.pressure > range[1] + 0.01));
    $('angle').classList.toggle('off', asked != null && Math.abs(halfTurn(degrees() - asked)) > ANGLE_SLACK);
    const words = player.playing || !hand.kit ? '' : holdWords(hand.kit);
    $('aim').textContent = words && `This step: ${words}`;
    $('aim').classList.toggle('off', !!$('pBrush').querySelector('.off'));
    $('auto').setAttribute('aria-pressed', hand.angle == null);
    pressure();
    angle();
    draw();
  }

  /** Everything that changes with each contact. Called on every frame of a stroke. */
  function draw() {
    const now = studio.inUse,
      {brush} = now;
    $('heldn').textContent = brush.tool.name;
    $('heldt').textContent = stateOf(brush);
    $('facts').textContent = facts(brush.tool);
    $('mix').title = mixInWords({parts: brush.averageParts(), colour: brush.averageColour() ?? []});
    $('pressure').textContent = `Pressure ${percent(now.press)}`;
    $('angle').textContent =
      player.playing || hand.live || hand.angle != null ? `Angle ${Math.round(halfTurn(now.angle / DEGREE))}°` : 'Angle';
    $('hand').classList.toggle('mixing', hand.target != null && !player.playing);
    $('mix').innerHTML = (hand.target && !player.playing ? compareView(brush, hand.target) : '') + mixView(brush);
    $('hand').dataset.load = brush.level().toFixed(4);
    $('re').disabled = !hand.canReload;
    if ($('mini').clientWidth) drawBrush(prepare($('mini')), now, {lineAt: $('mini').clientHeight - 5});
    if (!$('side').clientWidth) return;
    const {press: range, angle: asked} = aim(),
      side = prepare($('side'));
    drawBrush(side, now);
    drawPressure(side, now, range, aimColour);
    drawContact(prepare($('contact')), now, {fixed: hand.angle != null, target: asked == null ? null : asked * DEGREE, colour: aimColour});
  }
  return {draw};
}
