import {TOOLS, type Tool, type ToolId} from '../../data/tools.ts';
import {isKnife} from '../../engine/index.ts';

/* Small drawings of the tools for the row of brushes. */
const WOOD = '#b48255',
  STEEL = '#aeb4ba',
  HAIR = '#e9dcc0',
  BLADE = '#cdd3d8';

function Knife({width: w, length}: Tool['icon']) {
  return (
    <>
      <path d="M23 1v19" stroke={WOOD} strokeWidth="5" strokeLinecap="round" />
      <path d="M23 20v7" stroke={STEEL} strokeWidth="2" />
      <path d={`M${23 - w / 5} 27h${w / 2.5}L${23 + w / 2} ${27 + length}H${23 - w / 2}Z`} fill={BLADE} />
    </>
  );
}

function Brush({width: w, length, shape}: Tool['icon'] & Pick<Tool, 'shape'>) {
  const fan = shape === 'fan',
    ferrule = fan ? 7 : w,
    y = 48 - length,
    tip = fan ? 44 : 46,
    belly = shape === 'flat' || w < 5 ? 46 : 50; // rounded tips, except on the flat brushes and the liner
  return (
    <>
      <path d={`M23 1v${y - 8}`} stroke={WOOD} strokeWidth={w > 20 && !fan ? 9 : 5} strokeLinecap="round" />
      <rect x={23 - ferrule / 2} y={y - 7} width={ferrule} height="8" fill={STEEL} />
      <path d={`M${23 - ferrule / 2} ${y + 1}h${ferrule}L${23 + w / 2} ${tip}Q23 ${belly} ${23 - w / 2} ${tip}Z`} fill={HAIR} />
    </>
  );
}

export function ToolIcon({id}: {id: ToolId}) {
  const {icon, shape} = TOOLS[id];
  return (
    <svg viewBox="0 0 46 50" aria-hidden="true">
      {isKnife(id) ? <Knife {...icon} /> : <Brush {...icon} shape={shape} />}
    </svg>
  );
}
