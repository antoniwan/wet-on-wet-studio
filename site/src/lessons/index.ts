import {FREE, LESSON_DATA} from '../data/lessons/index.ts';
import type {Kit, Lesson} from '../data/lessons/common.ts';
import {LIQUID} from '../data/paints.ts';
import type {DemoLesson, DemoScript} from './demo.ts';
import {cabinDemos} from './demos/cabin.ts';
import {duskDemos} from './demos/dusk.ts';
import {fallsDemos} from './demos/falls.ts';
import {lakeDemos} from './demos/lake.ts';
import {waveDemos} from './demos/wave.ts';

/** By lesson id, then by step id. */
export const DEMOS: Record<string, Record<string, DemoScript>> = {
  lake: lakeDemos,
  dusk: duskDemos,
  cabin: cabinDemos,
  falls: fallsDemos,
  wave: waveDemos,
};

/** Every lesson, each step joined to its demo by id. A step without one has `demo` undefined. */
export const LESSONS: DemoLesson[] = LESSON_DATA.map(lesson => ({
  ...lesson,
  steps: lesson.steps.map(step => ({...step, demo: DEMOS[lesson.id]?.[step.id]})),
}));

export const findLesson = (id: string | null) => LESSONS.find(l => l.id === id);

/** The name of a lesson, or of free painting. */
export const lessonName = (id: string) => (findLesson(id) ?? FREE).name;

/** The picture of a finished step. tests/check.py --accept writes it. */
export const resultPicture = (lesson: Lesson, index: number) => `images/steps/${lesson.id}-${index + 1}.jpg`;

/** Thinned without liquid white: the palette has no thinner, so the learner cannot mix this kit there. */
export const isReadyOnly = ({mix, thin = 0}: Kit) => thin > 0 && !mix?.[LIQUID];
