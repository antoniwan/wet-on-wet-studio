/* The paint engine's public face. It knows nothing about lessons, saving or the page. Paints and tools are in data/. */
export {ABSORPTION, cssColour, describeMix, difference, fromAbsorbance, inBulk, laidColour, mix, paintName, strength} from './colour.ts';
export {CANVAS_KEY, FIXED, moveParts, OLD_SLOTS, present, readMixes, shareOf, shares, SLOTS, withPaints} from './slots.ts';
export {reseed} from './random.ts';
export {Surface} from './surface.ts';
export type {DryPaint} from './surface.ts';
export {ReliefSurface} from './relief.ts';
export {Board} from './board.ts';
export {Brush, EDGE_DEPTH, isKnife, isStick} from './brush.ts';
export type {MixPart, Rgb} from './colour.ts';
export type {Mixes, PartKey, Slots} from './slots.ts';
export type {BrushPaint, PaintSample} from './brush.ts';
export {Stroke} from './stroke.ts';
export {enlarge} from './enlarge.ts';
