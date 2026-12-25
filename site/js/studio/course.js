import {findLesson, LESSONS} from '../lessons/index.js';
import {Observable} from '../observable.js';

export const FREE = 'free';

/* Which painting is being followed and how far along it is. */
export class Course extends Observable {
  constructor(settings) {
    super();
    this.settings = settings;
    this.isNew = settings.get('lesson', null) == null; // never chose a painting
    this.guides = true;
    this.#set(settings.get('lesson', LESSONS[0].id), settings.get('step', 0));
  }

  get lesson() {
    return findLesson(this.id);
  } // undefined in free painting
  get step() {
    return this.lesson?.steps[this.index];
  }
  get name() {
    return this.lesson?.name ?? 'Free painting';
  }

  choose(id, index = 0) {
    this.#set(id, index);
    this.settings.set('lesson', this.id);
    this.settings.set('step', this.index);
    this.isNew = false;
    this.notify();
  }
  goTo(index) {
    this.#set(this.id, index);
    this.settings.set('step', this.index);
    this.notify();
  }
  toggleGuides() {
    this.guides = !this.guides;
    this.notify();
  }

  #set(id, index) {
    this.id = id === FREE || findLesson(id) ? id : LESSONS[0].id;
    this.index = this.lesson?.steps[index] ? index : 0;
  }
}
