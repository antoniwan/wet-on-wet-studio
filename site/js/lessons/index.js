import {FREE, LESSON_DATA} from '../data/lessons/index.js';
import {LIQUID} from '../data/paints.js';
import {duskDemos} from './demos/dusk.js';
import {lakeDemos} from './demos/lake.js';

/** By lesson id, then by step id. */
export const DEMOS = {lake: lakeDemos, dusk: duskDemos};

/** Every lesson, each step joined to its demo by id. A step without one has `demo` undefined. */
export const LESSONS = LESSON_DATA.map(lesson => ({
  ...lesson,
  steps: lesson.steps.map(step => ({...step, demo: DEMOS[lesson.id]?.[step.id]})),
}));

export const findLesson = id => LESSONS.find(l => l.id === id);

/** The name of a lesson, or of free painting. */
export const lessonName = id => (findLesson(id) ?? FREE).name;

/** The picture of a finished step. tests/check.py --accept writes it. */
export const resultPicture = (lesson, index) => `images/steps/${lesson.id}-${index + 1}.jpg`;

/** Thinned without liquid white: the palette has no thinner, so the learner cannot mix this kit there. */
export const isReadyOnly = ({mix, thin}) => thin > 0 && !mix?.[LIQUID];
