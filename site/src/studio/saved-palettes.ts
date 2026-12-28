import type {PaintSet} from '../data/palette.ts';
import {settable} from './palette.ts';
import type {SettingsStore} from './settings.ts';

/* The palettes that the visitor saved by name. They are lists of paints: nothing here changes the palette or a painting.
   The setting is read again each time, because another tab may have changed it. */
export class SavedPalettes {
  #settings: SettingsStore;

  constructor(settings: SettingsStore) {
    this.#settings = settings;
  }
  /** By name. Leaves out what cannot be set out, such as a paint that this version does not have. */
  get list(): PaintSet[] {
    const stored: unknown = this.#settings.get('palettes');
    if (!Array.isArray(stored)) return [];
    return stored
      .filter((set): set is PaintSet => typeof set?.name === 'string' && Array.isArray(set.paints))
      .map(({name, paints}) => ({name, paints: settable(paints)}))
      .sort((a, b) => a.name.localeCompare(b.name));
  }
  /** Takes the place of one with the same name. False if the browser does not keep it. */
  save({name, paints}: PaintSet) {
    this.#settings.set('palettes', [...this.#others(name), {name, paints: settable(paints)}]);
    return this.has(name);
  }
  delete(name: string) {
    this.#settings.set('palettes', this.#others(name));
  }
  has(name: string) {
    return this.list.some(set => set.name === name);
  }
  #others(name: string) {
    return this.list.filter(set => set.name !== name);
  }
}
