/* Small drawings of the tools for the row of brushes: bristle width and length, or blade width. */
const BRISTLES = {two: [30, 15], one: [17, 15], round: [17, 17], fan: [32, 15], fil: [9, 15], liner: [3, 19]},
  BLADES = {k10: 21, k5: 14};
const WOOD = '#b48255',
  STEEL = '#aeb4ba',
  HAIR = '#e9dcc0',
  BLADE = '#cdd3d8';

const knife = w =>
  `<path d="M23 1v19" stroke="${WOOD}" stroke-width="5" stroke-linecap="round"/><path d="M23 20v7" stroke="${STEEL}" stroke-width="2"/><path d="M${23 - w / 5} 27h${w / 2.5}L${23 + w / 2} 47H${23 - w / 2}Z" fill="${BLADE}"/>`;

function brush(id) {
  const [w, length] = BRISTLES[id],
    fan = id === 'fan',
    ferrule = fan ? 7 : w,
    y = 48 - length,
    tip = fan ? 44 : 46,
    belly = ['round', 'fil', 'fan'].includes(id) ? 50 : 46;
  return `<path d="M23 1v${y - 8}" stroke="${WOOD}" stroke-width="${id === 'two' ? 9 : 5}" stroke-linecap="round"/><rect x="${23 - ferrule / 2}" y="${y - 7}" width="${ferrule}" height="8" fill="${STEEL}"/><path d="M${23 - ferrule / 2} ${y + 1}h${ferrule}L${23 + w / 2} ${tip}Q23 ${belly} ${23 - w / 2} ${tip}Z" fill="${HAIR}"/>`;
}

export const toolIcon = id => `<svg viewBox="0 0 46 50" aria-hidden="true">${BLADES[id] ? knife(BLADES[id]) : brush(id)}</svg>`;
