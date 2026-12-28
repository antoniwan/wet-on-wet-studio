import {ANGLE} from '../data/hold.ts';
import type {Hold} from '../data/lessons/common.ts';
import type {Studio} from '../studio/studio.ts';
import {holdWords, partsOf} from './kit-words.ts';
import {DEGREE} from './numbers.ts';

const ANGLE_SLACK = 15; // degrees off the angle asked for that still count as right

/** The same angle within ANGLE.min and ANGLE.max. */
export const halfTurn = (v: number) => {
  const turn = ANGLE.max - ANGLE.min;
  return ((((v - ANGLE.min) % turn) + turn) % turn) + ANGLE.min;
};
/** The angle that the brush is set to, in whole degrees. */
export const degreesOf = ({angle}: {angle: number | null}) => Math.round((angle ?? 0) / DEGREE);

/** Everything that the page shows of the brush in use, as text. */
export function drawnBrush({inUse: {brush, press, part, angle}, hand}: Studio) {
  return [brush.id, brush.version, press, part, angle, hand.live != null, devicePixelRatio].join();
}

/** How the lesson step asks to hold the tool, while its own tool is in hand, and which parts of that are not met. */
export function aimOf({hand, player}: Studio) {
  const kit = player.playing ? null : hand.kit,
    hold: Hold = kit?.hold ?? {},
    {press, angle} = hold,
    parts = partsOf(hold);
  const off = {
    part: parts.length > 0 && !parts.includes(hand.part),
    press: press != null && (hand.pressure < press[0] - 0.01 || hand.pressure > press[1] + 0.01),
    angle: angle != null && Math.abs(halfTurn(degreesOf(hand) - angle)) > ANGLE_SLACK,
  };
  return {hold, parts, words: kit ? holdWords(kit) : '', off, anyOff: off.part || off.press || off.angle};
}
