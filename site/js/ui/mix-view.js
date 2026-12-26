import {cssColour, describeMix, difference, LIQUID, mix, PAINTS} from '../engine/index.js';

const WIDE = 50, // width of one mound in the drawing
  TALL = 58,
  MOST = 4; // mounds shown; with more paints than this, the smallest are added together

const OTHER = 'other';

export const partName = key =>
  key === OTHER ? 'Other' : key === LIQUID ? 'Liquid white' : key === 'canvas' ? 'Canvas paint' : PAINTS[key].name;
const percent = v => (v < 0.01 ? '<1%' : Math.round(v * 100) + '%');

/** A mix in words, for example "Titanium White 80%, Phthalo Blue 20%". */
export const mixInWords = ({parts, colour}) =>
  describeMix(parts, colour)
    .map(p => `${partName(p.key)} ${percent(p.amount)}`)
    .join(', ');

function together(list) {
  const amount = list.reduce((s, p) => s + p.amount, 0),
    effect = list.reduce((s, p) => s + p.effect, 0),
    colour = [0, 1, 2].map(k => list.reduce((s, p) => s + p.colour[k] * p.amount, 0) / amount);
  return {key: OTHER, amount, effect, colour};
}

const CLOSE = {light: 0.035, hue: 0.02}; // smaller differences than these are hard to see

/** What is wrong with a mix, in words. The larger of the two hue differences is named, because one is corrected at a time. */
export function differenceInWords(colour, target) {
  const {light, red, yellow} = difference(colour, target),
    words = [];
  if (Math.abs(light) > CLOSE.light) words.push(light > 0 ? 'too light' : 'too dark');
  if (Math.max(Math.abs(red), Math.abs(yellow)) > CLOSE.hue)
    words.push(Math.abs(red) > Math.abs(yellow) ? (red > 0 ? 'too red' : 'too green') : yellow > 0 ? 'too yellow' : 'too blue');
  return words.length ? words.join(', ').replace(/^t/, 'T') : 'Close to the target';
}

/* The colour to mix, touching the colour on the brush. */
export function compareView(brush, target) {
  const wanted = mix(target),
    colour = brush.averageColour();
  return `<div class="compare"><span style="background:${cssColour(wanted)}"></span><span style="${colour ? `background:${cssColour(colour)}` : ''}"></span>
    <small>Target</small><small>Brush</small><p>${colour ? differenceInWords(colour, wanted) : 'No paint yet'}</p></div>`;
}

/* What is on the brush, as mounds of paint. The height of a mound is the amount of that paint on the brush. The band
   below shows how much each paint affects the colour, which is large for a strong paint even when its mound is low. */
export function mixView(brush) {
  const level = Math.min(1, brush.level()),
    colour = brush.averageColour();
  if (!colour) return '';
  let list = describeMix(brush.averageParts(), colour);
  if (list.length > MOST) list = [...list.slice(0, MOST - 1), together(list.slice(MOST - 1))];
  const mound = (p, i) => {
    const high = Math.max(2, p.amount * level * TALL),
      x = i * WIDE;
    return `<path d="M${x} ${TALL}C${x + 13} ${TALL} ${x + 13} ${TALL - high} ${x + 25} ${TALL - high}S${x + 37} ${TALL} ${x + 50} ${TALL}Z" fill="${cssColour(p.colour)}"/>`;
  };
  return `<div class="mounds" style="--n:${MOST}"><svg viewBox="0 0 ${WIDE * MOST} ${TALL}" preserveAspectRatio="none" aria-hidden="true">${list.map(mound).join('')}</svg>
    ${list.map(p => `<span><b>${percent(p.amount)}</b><small>${partName(p.key)}</small></span>`).join('')}</div>
    <div class="effect"><small>Effect on colour</small><div role="img" aria-label="Effect on colour: ${list.map(p => `${partName(p.key)} ${percent(p.effect)}`).join(', ')}">${list
      .map(p => `<i style="flex:${p.effect.toFixed(3)};background:${cssColour(p.colour)}"></i>`)
      .join('')}</div></div>`;
}
