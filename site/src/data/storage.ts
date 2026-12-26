import type {Group, Sort} from './paintings.ts';

/* Names under which everything is kept in the browser. Paintings are already saved under them: to change one, move the
   saved data too (see "Storage" in docs/ARCHITECTURE.md). site/privacy.html describes them to visitors. */
export const DATABASE = {
  name: 'wow-studio',
  version: 2,
  stores: {
    records: 'paintings', // one small record each, listed on every visit
    pixels: 'pixels', // the wet paint, by painting id
    pictures: 'pictures', // a full-size JPEG data URL, by painting id
  },
};

/** localStorage keys start with this. */
export const PREFIX = 'wow-';

export interface Settings {
  /** lesson id */
  lesson: string | null;
  step: number;
  /** pressure, percent */
  press: number;
  /** "Mix it yourself" */
  mix: boolean;
  /** show the palette in 3D, where the browser can */
  palette3d: boolean;
  /** id of the open painting */
  current: string | null;
  /** which panels beside the canvas are open, on wide screens */
  panels: {lesson: boolean; brush: boolean};
  /** choices on the Paintings screen */
  view: {sort?: Sort; group?: Group};
}

/** Every setting, with the value it has until the visitor changes it. */
export const SETTINGS: Settings = {
  lesson: null,
  step: 0,
  press: 50,
  mix: false,
  palette3d: true,
  current: null,
  panels: {lesson: true, brush: true},
  view: {},
};
