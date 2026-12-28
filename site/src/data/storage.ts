import type {Group, Sort} from './paintings.ts';
import type {PaintKey} from './paints.ts';
import {PALETTE, type PaintSet} from './palette.ts';
import {STARTER_TOOLS, type ToolId, type ToolSet} from './tools.ts';

/* Names under which everything is kept in the browser. Paintings are already saved under them: to change one, move the
   saved data too (see "Storage" in docs/ARCHITECTURE.md). site/privacy.html describes them to visitors. */
export const DATABASE = {
  name: 'wow-studio',
  version: 2,
  stores: {
    records: 'paintings', // one small record each, listed on every visit
    pixels: 'pixels', // the wet paint by painting id, and the dry paint by the id and `.dry`
    pictures: 'pictures', // a full-size JPEG data URL, by painting id
  },
};

/** What is around the painting: the palette, the brushes and the undo history. Kept apart from the paintings, because it can
    be lost without harm. */
export const SESSION = {
  name: 'wow-session',
  version: 1,
  stores: {
    state: 'state', // the brushes under the key `now`, and the palette under `palette`
    steps: 'steps', // undo steps, and the dry paint they need, by key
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
  /** the paints set out on the palette */
  paints: PaintKey[];
  /** palettes that the visitor saved, by name */
  palettes: PaintSet[];
  /** the tools in the row */
  tools: readonly ToolId[];
  /** sets of tools that the visitor saved, by name */
  toolsets: ToolSet[];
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
  paints: PALETTE.standard,
  palettes: [],
  tools: STARTER_TOOLS,
  toolsets: [],
  current: null,
  panels: {lesson: true, brush: true},
  view: {},
};
