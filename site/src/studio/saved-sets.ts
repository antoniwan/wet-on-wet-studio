import type {Settings} from '../data/storage.ts';
import {settable} from './palette.ts';
import type {SettingsStore} from './settings.ts';
import {knownTools} from './tool-row.ts';

/** The settings that hold a list of sets with a name. */
export type SetsKey = 'palettes' | 'toolsets';
type SetOf<K extends SetsKey> = Settings[K][number];

/* The palettes or sets of tools that the visitor saved by name. They are only lists: nothing here changes what is set
   out, or a painting. The setting is read again each time, because another tab may have changed it. */
export class SavedSets<K extends SetsKey> {
  #settings: SettingsStore;
  #key: K;
  #read: (stored: SetOf<K>) => SetOf<K> | null;

  /** @param read gives a stored set without what this version does not have, or null if it is damaged */
  constructor(settings: SettingsStore, key: K, read: (stored: SetOf<K>) => SetOf<K> | null) {
    this.#settings = settings;
    this.#key = key;
    this.#read = read;
  }
  /** By name. */
  get list(): SetOf<K>[] {
    const stored: unknown = this.#settings.get(this.#key);
    if (!Array.isArray(stored)) return [];
    return stored
      .filter(set => typeof set?.name === 'string')
      .map(set => this.#read(set))
      .filter(set => set != null)
      .sort((a, b) => a.name.localeCompare(b.name));
  }
  /** Takes the place of one with the same name. False if the browser does not keep it. */
  save(set: SetOf<K>) {
    this.#store([...this.#others(set.name), set]);
    return this.has(set.name);
  }
  delete(name: string) {
    this.#store(this.#others(name));
  }
  has(name: string) {
    return this.list.some(set => set.name === name);
  }
  #others(name: string) {
    return this.list.filter(set => set.name !== name);
  }
  #store(sets: SetOf<K>[]) {
    this.#settings.set(this.#key, sets as Settings[K]);
  }
}

export const savedPalettes = (settings: SettingsStore) =>
  new SavedSets(settings, 'palettes', ({name, paints}) => (Array.isArray(paints) ? {name, paints: settable(paints)} : null));
export const savedToolSets = (settings: SettingsStore) =>
  new SavedSets(settings, 'toolsets', ({name, tools}) => (Array.isArray(tools) ? {name, tools: knownTools(tools)} : null));
