import {CANVAS} from '../canvas.js';
import {dusk} from './dusk.js';
import {lake} from './lake.js';

/** In the order the page shows them. */
export const LESSON_DATA = [lake, dusk];

/** Painting without a lesson. The id is saved with paintings. */
export const FREE = {
  id: 'free',
  name: 'Free painting',
  text: 'There are no steps or guides. Select a brush, tap a colour on the palette to load it, and paint. New canvas lets you choose a white, black or dry canvas.',
  order: 'Paint the sky from light to dark. Paint the land from far to near. Put thin paint over thick paint.',
};

/** What every lesson needs besides brushes and paints, for the page to print. */
export const SUPPLIES = [
  `Canvas, ${CANVAS.width / CANVAS.inch} by ${CANVAS.height / CANVAS.inch} inches`,
  'Palette',
  'Paint thinner',
  'Paper towels',
  'Good ventilation',
];
