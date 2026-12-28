import {SESSION} from '../data/storage.ts';
import {TOOLS, type ToolId} from '../data/tools.ts';
import type {BrushPaint, DryPaint} from '../engine/index.ts';
import type {Hand, HandState, Held} from '../studio/hand.ts';
import type {Painting, UndoStep} from '../studio/painting.ts';
import type {Palette, PaletteState} from '../studio/palette.ts';
import type {Course} from '../studio/course.ts';
import type {Player} from '../studio/player.ts';
import {finished, openStores, result} from './database.ts';
import type {Keeper} from './keeper.ts';
import {packPalette, plainPixels, stepPixels, unpackPalette, type StoredPalette, type StoredStep} from './packing.ts';

const {state: STATE, steps: STEPS} = SESSION.stores,
  NOW = 'now',
  PALETTE = 'palette', // the two keys in the store STATE
  AFTER = 1000, // ms of quiet before it is stored
  MOST_BYTES = 70e6, // of undo steps: two steps that cover a whole canvas
  MOST_STEPS = 40;

/** A brush and its paint around one stroke. The brush is named by its tool, and the states by keys. */
interface StoredHeld {
  tool: ToolId;
  before: BrushPaint;
  after: BrushPaint | null;
  key: string;
  was: string;
}
interface StepRecord extends StoredStep {
  held: StoredHeld | null;
  /** key of the dry paint, or null. Missing on older steps. */
  dry?: string | null;
}
interface SessionRecord {
  /** the painting that the undo steps belong to, as it was stored then, or null */
  painting: {id: string; updated: number} | null;
  lesson: string;
  step: number;
  /** what the hand holds. Older versions stop at brushes that they cannot read. They look for the names below, so they do not
      find this, and start with clean brushes. */
  inHand: HandState;
  /** the same, as versions from 3.1.0 to 3.11.3 stored it, and those before them */
  holding?: HandState;
  hand?: HandState;
  /** keys in the store STEPS, the oldest first */
  undo: string[];
  redo: string[];
  /** key of the dry paint on the canvas, which is stored with the painting. Other dry paint that a step needs is in the
      store STEPS */
  dry?: string | null;
}
export interface KeptSession {
  record: SessionRecord;
  palette: PaletteState | null;
}
interface SessionParts {
  painting: Painting;
  palette: Palette;
  hand: Hand;
  course: Course;
  player: Player;
  keeper: Keeper;
}

const newKey = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 10);

/* Keeps what is around the painting for the next visit: the palette, the brushes and the undo history. It has a database of
   its own, because losing any of this costs little. Nothing here may stop a painting from being saved, so every failure is
   ignored. The last tab that was used decides what is kept. */
export class Session {
  #parts: SessionParts;
  #db: IDBDatabase | null = null;
  #timer: ReturnType<typeof setTimeout> | undefined;
  #keys = new WeakMap<object, string>(); // the states that Hand compares, by key
  #palette = -1; // revision of the palette that was stored
  #saving = Promise.resolve();
  #noSteps = false; // storage is full, so the undo history is not kept
  #started = false;

  constructor(parts: SessionParts) {
    this.#parts = parts;
    parts.keeper.makeRoom = () => this.#makeRoom();
  }

  /** What was kept, without the undo steps, or null. Never throws. */
  async read(): Promise<KeptSession | null> {
    try {
      this.#db = await openStores(SESSION.name, SESSION.version, Object.values(SESSION.stores));
      const store = this.#db.transaction(STATE).objectStore(STATE),
        [record, palette] = await Promise.all([
          result<SessionRecord | undefined>(store.get(NOW)),
          result<StoredPalette | undefined>(store.get(PALETTE)),
        ]);
      return record ? {record, palette: palette ? unpackPalette(palette) : null} : null;
    } catch {
      return null;
    }
  }

  /** Puts back what was kept, and starts keeping. Call it once, after the last painting is open.
      @param untouched whether the brush and the palette are still as the page made them */
  async start(kept: KeptSession | null, untouched: boolean) {
    const {hand, palette, painting, course, keeper} = this.#parts;
    try {
      if (kept && untouched) {
        const {record} = kept,
          kits = course.id === record.lesson && course.index === record.step ? course.step?.kits : undefined;
        hand.restore(record.inHand ?? record.holding ?? record.hand!, kits, key => this.#object(key));
        if (kept.palette) palette.load(kept.palette);
      }
      const stored = keeper.stored,
        from = kept?.record.painting;
      if (kept && stored && from?.id === stored.id && from.updated === stored.updated) await this.#restoreSteps(kept.record, painting);
    } catch (e) {
      console.error(e);
    }
    this.#started = true;
    for (const part of [hand, painting, keeper, course]) part.subscribe(() => this.#later());
    palette.onChange = () => this.#later();
  }

  async #restoreSteps({undo, redo, dry}: SessionRecord, painting: Painting) {
    const version = painting.version,
      store = this.#db!.transaction(STEPS).objectStore(STEPS),
      read = (keys: string[]) => Promise.all(keys.map(key => result<StepRecord | undefined>(store.get(key)))),
      [before, after] = await Promise.all([read(undo), read(redo)]),
      layers = new Map<string, DryPaint>();
    if (dry && painting.settled.dry) this.#keepKey(layers, dry, painting.settled.dry);
    for (const key of new Set([...before, ...after].map(s => s?.dry)))
      if (key && !layers.has(key)) {
        const layer = await result<DryPaint | undefined>(this.#db!.transaction(STEPS).objectStore(STEPS).get(key));
        if (layer) this.#keepKey(layers, key, layer);
      }
    // a step that is missing breaks the row: only the newer ones can be used
    const usable = (steps: (StepRecord | undefined)[], keys: string[]) => {
      const from = steps.findLastIndex(s => !s || (s.dry && !layers.has(s.dry))) + 1;
      return steps.slice(from).map((s, i) => this.#step(s!, keys[from + i], layers));
    };
    const [steps, undone] = [usable(before, undo), usable(after, redo)];
    if (painting.version === version && !painting.unsettled) this.#parts.keeper.withoutSaving(() => painting.restoreHistory(steps, undone));
  }

  #keepKey(layers: Map<string, DryPaint>, key: string, layer: DryPaint) {
    layers.set(key, layer);
    this.#keys.set(layer, key);
  }
  #step({held, dry, ...stored}: StepRecord, key: string, layers: Map<string, DryPaint>): UndoStep {
    return {...plainPixels(stored), key, dry: (dry && layers.get(dry)) || null, held: held && held.tool in TOOLS ? this.#held(held) : null};
  }
  #held({tool, before, after, key, was}: StoredHeld): Held {
    const {hand} = this.#parts,
      held = this.#object(key) as Held;
    return Object.assign(held, {brush: hand.brushOf(tool), before, after, was: this.#object(was)});
  }

  /** The same key always gives the same object, and the reverse. */
  #object(key: string) {
    const object = (this.#objects[key] ??= {});
    this.#keys.set(object, key);
    return object;
  }
  #objects: Record<string, object> = {}; // only those that came from storage
  #key = (object: object) => {
    let key = this.#keys.get(object);
    if (!key) this.#keys.set(object, (key = newKey()));
    return key;
  };

  #later() {
    clearTimeout(this.#timer);
    this.#timer = setTimeout(() => this.save(), AFTER);
  }

  /** Stores everything now, unless a stroke or a demo is in progress. */
  save() {
    clearTimeout(this.#timer);
    const {hand, player} = this.#parts;
    if (!this.#started || !this.#db) return this.#saving;
    if (hand.live || player.playing) this.#later();
    else this.#saving = this.#saving.then(() => this.#save()).catch(() => {}); // the next change tries again
    return this.#saving;
  }

  async #save() {
    const {hand, palette, painting, course, keeper} = this.#parts,
      stored = keeper.stored; // null while the painting itself has not been saved: that calls save() again
    const steps = stored && !this.#noSteps ? this.#fitting(painting) : {undo: [], redo: []},
      kept = new Map([...steps.undo, ...steps.redo].map(s => [s.key, s])),
      {dry} = painting.settled,
      layers = new Map([...kept.values()].flatMap(s => (s.dry && s.dry !== dry ? [[this.#key(s.dry), s.dry] as const] : [])));
    const record: SessionRecord = {
      painting: stored,
      lesson: course.id,
      step: course.index,
      inHand: hand.state(course.step?.kits, this.#key),
      undo: steps.undo.map(s => s.key),
      redo: steps.redo.map(s => s.key),
      dry: dry && this.#key(dry),
    };
    const {revision} = palette,
      tx = this.#db!.transaction([STATE, STEPS], 'readwrite'),
      state = tx.objectStore(STATE),
      store = tx.objectStore(STEPS);
    if (palette.touched && revision !== this.#palette) state.put(packPalette(palette.state()), PALETTE);
    state.put(record, NOW);
    if (stored) {
      const keys = store.getAllKeys();
      keys.onsuccess = () => {
        for (const key of keys.result as string[]) if (!kept.delete(key) && !layers.delete(key)) store.delete(key);
        for (const [key, layer] of layers) store.put(layer, key);
        for (const [key, step] of kept) if (step.key === key) store.put(this.#stored(step), key); // not undone meanwhile
      };
    }
    await finished(tx);
    this.#palette = revision;
  }

  #stored({held, dry, ...step}: UndoStep): StepRecord {
    return {
      ...stepPixels(step),
      dry: dry && this.#key(dry),
      held: held && {tool: held.brush.id, before: held.before, after: held.after, key: this.#key(held), was: this.#key(held.was)},
    };
  }

  /** The newest steps that fit, and what was undone if there is room left. */
  #fitting({history, settled}: Painting) {
    let bytes = 0,
      count = 0;
    const layers = new Set([settled.dry]);
    const newest = (steps: readonly UndoStep[]) => {
      let from = steps.length;
      while (from > 0) {
        const {w, h, medium, dry} = steps[from - 1];
        bytes += w * h * (medium ? 10 : 8);
        if (dry && !layers.has(dry)) bytes += dry.height.length * 8;
        layers.add(dry);
        if (++count > 1 && (bytes > MOST_BYTES || count > MOST_STEPS)) break;
        from--;
      }
      return steps.slice(from);
    };
    return {undo: newest(history.undo), redo: newest(history.redo)};
  }

  /** The painting needs the space. */
  async #makeRoom() {
    this.#noSteps = true;
    if (!this.#db) return;
    const tx = this.#db.transaction(STEPS, 'readwrite');
    tx.objectStore(STEPS).clear();
    await finished(tx);
  }
}
