import {dusk} from './dusk.js';
import {lake} from './lake.js';

/** In the order the picker shows them. To add a painting, write a file like lake.js and list it here. */
export const LESSONS = [lake, dusk];

export const findLesson = id => LESSONS.find(l => l.id === id);
