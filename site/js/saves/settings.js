import {PREFIX, SETTINGS} from '../data/storage.js';

/* Small preferences in localStorage. Storage can be blocked, so nothing here may throw. data/storage.js lists them all. */
export const settings = {
  get(key) {
    try {
      return JSON.parse(localStorage.getItem(PREFIX + key)) ?? SETTINGS[key];
    } catch {
      return SETTINGS[key];
    }
  },
  set(key, value) {
    try {
      localStorage.setItem(PREFIX + key, JSON.stringify(value));
    } catch {
      /* not kept */
    }
  },
};
