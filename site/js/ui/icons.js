import {TOOLS} from '../data/tools.js';
import {isKnife} from '../engine/index.js';

/* Small drawings of the tools for the row of brushes. */
const WOOD = '#b48255',
  STEEL = '#aeb4ba',
  HAIR = '#e9dcc0',
  BLADE = '#cdd3d8';

const knife = ({width: w, length}) =>
  `<path d="M23 1v19" stroke="${WOOD}" stroke-width="5" stroke-linecap="round"/><path d="M23 20v7" stroke="${STEEL}" stroke-width="2"/><path d="M${23 - w / 5} 27h${w / 2.5}L${23 + w / 2} ${27 + length}H${23 - w / 2}Z" fill="${BLADE}"/>`;

function brush({width: w, length}, shape) {
  const fan = shape === 'fan',
    ferrule = fan ? 7 : w,
    y = 48 - length,
    tip = fan ? 44 : 46,
    belly = shape === 'flat' || w < 5 ? 46 : 50; // rounded tips, except on the flat brushes and the liner
  return `<path d="M23 1v${y - 8}" stroke="${WOOD}" stroke-width="${w > 20 && !fan ? 9 : 5}" stroke-linecap="round"/><rect x="${23 - ferrule / 2}" y="${y - 7}" width="${ferrule}" height="8" fill="${STEEL}"/><path d="M${23 - ferrule / 2} ${y + 1}h${ferrule}L${23 + w / 2} ${tip}Q23 ${belly} ${23 - w / 2} ${tip}Z" fill="${HAIR}"/>`;
}

export function toolIcon(id) {
  const {icon, shape} = TOOLS[id];
  return `<svg viewBox="0 0 46 50" aria-hidden="true">${isKnife(id) ? knife(icon) : brush(icon, shape)}</svg>`;
}
