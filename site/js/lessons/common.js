/* Shared by more than one step. A kit is a tool with its paint: {tool, mix, amount, thin?, does}. */

/** A kit's mix when the brush should be clean. */
export const CLEAN = null;
export const DARK_TREE = {black: 2, sap: 2, prus: 1};

/** Every painting starts here. */
export const COAT = {
  title: 'Apply liquid white',
  coat: 'white',
  kits: [],
  text: 'Cover the whole canvas with a thin, even layer of liquid white. Colours you add next will blend with this wet layer on the canvas.',
  why: 'On a dry canvas, paint catches on the weave and does not blend. To compare, start a dry canvas and paint one stroke.',
  real: 'Use a very thin layer. If you touch it, your fingertip should pick up a little white and still show its fingerprint.',
  guide: [],
};
