import {FREE} from '../data/lessons/index.ts';
import {findLesson, lessonName, LESSONS} from '../lessons/index.ts';
import {Observable} from '../observable.ts';
import type {SettingsStore} from './settings.ts';

/* Which painting is being followed and how far along it is. */
export class Course extends Observable {
  /** Of the lesson, or of free painting. */
  id!: string;
  index!: number;
  /** Never chose a painting. */
  isNew: boolean;
  guides = true;
  reached = 0; // how many steps have been painted on this canvas, in this lesson
  #settings: SettingsStore;

  constructor(settings: SettingsStore) {
    super();
    this.#settings = settings;
    this.isNew = settings.get('lesson') == null;
    this.#set(settings.get('lesson'), settings.get('step'));
  }

  get lesson() {
    return findLesson(this.id);
  } // undefined in free painting
  get step() {
    return this.lesson?.steps[this.index];
  }
  get name() {
    return lessonName(this.id);
  }

  choose(id: string, index = 0) {
    if (id !== this.id) this.reached = 0;
    this.#set(id, index);
    this.#settings.set('lesson', this.id);
    this.#settings.set('step', this.index);
    this.isNew = false;
    this.notify();
  }
  goTo(index: number) {
    this.#set(this.id, index);
    this.#settings.set('step', this.index);
    this.notify();
  }
  /** This step has been painted, or the ones before it if `index` is given. */
  paint(index = this.index + 1) {
    this.reached = Math.max(this.reached, index);
  }
  toggleGuides() {
    this.guides = !this.guides;
    this.notify();
  }

  #set(id: string | null, index: number) {
    this.id = id != null && (id === FREE.id || findLesson(id)) ? id : LESSONS[0].id;
    this.index = this.lesson?.steps[index] ? index : 0;
  }
}
