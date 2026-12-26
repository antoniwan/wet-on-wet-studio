/* The paint engine's public face. It knows nothing about lessons, saving or the page. Paints and tools are in data/. */
export {ABSORBANCE, CANVAS_KEY, cssColour, describeMix, difference, mix, paintName, PARTS, shares, strength} from './colour.js';
export {reseed} from './random.js';
export {Surface} from './surface.js';
export {ReliefSurface} from './relief.js';
export {Brush, EDGE_DEPTH, isKnife} from './brush.js';
export {Stroke} from './stroke.js';
