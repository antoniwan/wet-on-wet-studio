import {PREFIX, SETTINGS} from '../data/storage.ts';
import type {SettingsStore} from '../studio/settings.ts';

/* Small preferences in localStorage. Storage can be blocked, so nothing here may throw. data/storage.ts lists them all. */
export const settings: SettingsStore = {
  get(key) {
    try {
      return JSON.parse(localStorage.getItem(PREFIX + key) ?? 'null') ?? SETTINGS[key];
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
