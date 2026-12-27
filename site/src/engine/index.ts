/* The paint engine's public face. It knows nothing about lessons, saving or the page. Paints and tools are in data/. */
export {
  ABSORPTION,
  CANVAS_KEY,
  cssColour,
  currentParts,
  describeMix,
  difference,
  fromAbsorbance,
  inBulk,
  MEDIUM_PART,
  mix,
  paintName,
  PARTS,
  shares,
  strength,
} from './colour.ts';
export {reseed} from './random.ts';
export {Surface} from './surface.ts';
export type {DryPaint} from './surface.ts';
export {ReliefSurface} from './relief.ts';
export {Board} from './board.ts';
export {Brush, canHold, EDGE_DEPTH, handleWidth, isCloth, isKnife, isStick} from './brush.ts';
export type {MixPart, PartKey, Rgb} from './colour.ts';
export type {BrushPaint, PaintSample} from './brush.ts';
export {Stroke} from './stroke.ts';
export {enlarge} from './enlarge.ts';
