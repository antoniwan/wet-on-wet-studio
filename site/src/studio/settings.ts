import type {Settings} from '../data/storage.ts';

/** Where the studio keeps its small preferences. saves/settings.ts does it. */
export interface SettingsStore {
  get<K extends keyof Settings>(key: K): Settings[K];
  set<K extends keyof Settings>(key: K, value: Settings[K]): void;
}
/** Shows a short message. An empty one clears it. `stay` leaves it up until the next message. */
export type Say = (text: string, stay?: boolean) => void;
