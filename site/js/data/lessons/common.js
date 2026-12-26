/* Shared by more than one step.

   A lesson is {id, name, image, alsoTools?, steps}. Saved paintings hold the lesson's id and the step's position, and the pictures in
   images/steps/ and the demo's random numbers go by position too, so add steps at the end or migrate them.
   A step has an `id`, which joins it to its demo in lessons/demos/, and its texts. A kit is a tool with its paint: {tool, mix, amount, thin?, does, hold?}.
   hold is how to hold the tool: {part?, press?: [from, to], angle?: degrees}. It is shown, not set for the learner, and
   should agree with what the demo does.
   A step also has `brief`, its action in one line, and `fix`, pairs of what went wrong and what to do.
   A guide is a list of points, drawn as an arrow, or {motion, along} with the motion 'zigzag', 'circles' or 'taps',
   or {motion: 'tree', top, bottom, width}. */

/** A kit's mix when the brush should be clean. */
export const CLEAN = null;
export const DARK_TREE = {black: 2, sap: 2, prus: 1};

/** Every painting starts here. */
export const COAT = {
  id: 'coat',
  title: 'Apply liquid white',
  brief: 'Cover the whole canvas with a thin, even layer.',
  fix: [
    ['Later colours turn pale and slide.', 'The layer is too thick. With real paint, wipe some off with a paper towel.'],
    ['The brush drags and catches.', 'A dry spot. Cover it with liquid white before you go on.'],
  ],
  coat: true, // it lays the wet coat itself, so it has no demo
  kits: [],
  text: 'Cover the whole canvas with a thin, even layer of liquid white. Colours you add next will blend with this wet layer on the canvas. In the studio, a new lesson canvas already has it.',
  why: 'On a dry canvas, paint catches on the weave and does not blend. To compare, start a dry canvas and paint one stroke.',
  real: 'Use a very thin layer. If you touch it, your fingertip should pick up a little white and still show its fingerprint.',
  guide: [],
};

/** Every lesson ends with a signature. */
export const SIGNATURE_FIX = [
  ['The line skips.', 'Load the liner again and move more slowly.'],
  ['The line is too thick.', 'Use less pressure.'],
];
