/* The paint engine's public face. It knows nothing about lessons, saving or the page. */
export {PAINTS, LIQUID, ABSORBANCE, absorb, cssColour, describeMix, difference, mix, PARTS, shares, strength} from './colour.js';
export {reseed} from './random.js';
export {TOOLS, isKnife} from './tools.js';
export {Surface} from './surface.js';
export {ReliefSurface} from './relief.js';
export {Brush} from './brush.js';
export {Stroke} from './stroke.js';
