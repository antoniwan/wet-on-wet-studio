import {LESSON_START} from '../data/canvas.ts';
import {Observable} from '../observable.ts';
import type {Course} from '../studio/course.ts';
import type {Painting, Pixels} from '../studio/painting.ts';
import type {Say, SettingsStore} from '../studio/settings.ts';
import type {PaintingKeeper} from '../studio/studio.ts';
import {knownVarnish} from './packing.ts';
import {sizeOf, type Library, type PaintingRecord} from './library.ts';

const SAVE_AFTER = 900; // ms of quiet before an autosave

const isFull = (e: unknown) => (e as Partial<Error> | null)?.name === 'QuotaExceededError';

interface KeeperParts {
  library: Library;
  painting: Painting;
  course: Course;
  settings: SettingsStore;
  say: Say;
}

/* Keeps the painting on the easel saved, and swaps it for others. */
export class Keeper extends Observable implements PaintingKeeper {
  readonly library: Library;
  readonly painting: Painting;
  readonly course: Course;
  readonly settings: SettingsStore;
  readonly say: Say;
  current: PaintingRecord | null = null; // record of the painting on the easel, once it has one
  busy = false; // true while paintings are being swapped
  ready = false;
  unsaved = ''; // why the last save failed, until one succeeds
  /** Frees space when the storage is full. Set by Session. */
  makeRoom: () => Promise<void> = async () => {};
  #timer: ReturnType<typeof setTimeout> | undefined;
  #dirty = false;
  #writing = false;
  #loading = false;
  #place: Pick<PaintingRecord, 'lesson' | 'step' | 'reached'>;
  #seen: number | undefined; // `updated` of the stored version that the easel continues from
  #saving = Promise.resolve(true);

  constructor({library, painting, course, settings, say}: KeeperParts) {
    super();
    this.library = library;
    this.painting = painting;
    this.course = course;
    this.settings = settings;
    this.say = say;
    this.#place = this.#placeNow;
  }

  /** What the painting on the easel was named, or ''. The library has the record as it is after an edit. */
  get name() {
    return this.library.get(this.current?.id)?.name ?? '';
  }

  /** Which stored version is the same as what is on the easel, or null if none is. */
  get stored() {
    const {current} = this,
      updated = this.#seen;
    return current && updated != null && !this.#dirty && !this.#writing && !this.busy ? {id: current.id, updated} : null;
  }

  /** Opens the library and puts back the last painting, unless painting has already begun. Gives its record. */
  async begin() {
    this.painting.subscribe(() => this.#changed());
    let shown: PaintingRecord | null = null;
    try {
      await this.#connect();
      const untouched = () => !this.current && !this.#dirty && !this.painting.touched && !this.painting.unsettled;
      const last = this.library.get(this.settings.get('current')) ?? this.library.latest;
      if (last && untouched() && (await this.#load(last, untouched))) shown = last;
      else if (this.#dirty) this.#changed();
      navigator.storage?.persist?.(); // ask the browser not to clear paintings when space is short
    } catch (e) {
      this.unsaved = this.#problem(e);
    }
    this.notify();
    return shown;
  }

  async #connect() {
    await this.library.open(() => this.say('Close other tabs of this site to load your paintings', true));
    this.ready = true;
  }

  /** Saves after a failure. If the storage could not be opened, tries that again first. */
  async retry() {
    if (!this.ready)
      try {
        await this.#connect();
      } catch (e) {
        this.unsaved = this.#problem(e);
        this.notify();
        return false;
      }
    return this.save();
  }

  get #placeNow() {
    return {lesson: this.course.id, step: this.course.index, reached: this.course.reached};
  }

  /** For changes that come from storage: they are not new paint, and saving them would give the painting a new date. */
  withoutSaving(change: () => void) {
    this.#loading = true;
    change();
    this.#loading = false;
  }
  #changed() {
    if (this.#loading) return;
    this.#dirty = true;
    this.#place = this.#placeNow; // now, not at save time: the lesson may change first
    this.#later();
  }
  /** Saving stops the page for a moment, which would be felt in the middle of a stroke, so it waits for the end of one. */
  #later() {
    clearTimeout(this.#timer);
    this.#timer = setTimeout(() => (this.painting.unsettled ? this.#later() : this.save()), SAVE_AFTER);
  }

  /** The lesson or step changed, but not the paint. The date it was painted stays. */
  placeChanged() {
    const place = (this.#place = this.#placeNow);
    this.#saving = this.#saving.then(async saved => {
      if (this.current && !this.#dirty) await this.library.edit(this.current.id, place).catch(e => console.error(e));
      return saved;
    });
  }

  /** Saves now if there is anything to save. Gives false if it could not. Saves never overlap. */
  save() {
    return (this.#saving = this.#saving.then(() => this.#save()));
  }

  async #save() {
    clearTimeout(this.#timer);
    if (!this.#dirty) {
      if (this.ready) this.#allSaved();
      return true;
    }
    if (!this.ready) return false;
    this.#dirty = false;
    const {painting} = this,
      {colour, thick, medium, dry, varnish, ground} = painting.settled,
      {width, height} = painting.surface;
    const seen = this.#seen;
    let record: PaintingRecord = {
      ...(this.current ?? this.library.create()),
      ...this.library.get(this.current?.id),
      ...this.#place,
      updated: Date.now(),
      ground,
      varnish,
      width,
      height,
      blank: !painting.touched,
    };
    const {id} = record,
      write = () => this.library.save(record, {colour, thick, medium, dry}, this.#picture(), seen);
    this.#writing = true;
    try {
      record = await write().catch(async e => {
        if (!isFull(e)) throw e;
        await this.makeRoom();
        return write();
      });
    } catch (e) {
      this.#writing = false;
      this.#dirty = true;
      this.unsaved = this.#problem(e);
      this.notify();
      return false;
    }
    this.#writing = false;
    this.#continueFrom(record);
    if (record.id !== id && !record.blank)
      this.say('This painting was also changed in another tab. Both versions are saved in Paintings.', true);
    this.notify();
    return true;
  }

  /** Reads the list again after time in another tab, and shows the newer version if that tab painted on this
      painting and there is nothing unsaved here.
      @param idle says whether the canvas may be replaced now */
  async loadNewer(idle: () => boolean) {
    const free = () => idle() && this.current != null && !this.busy && !this.#dirty && !this.painting.unsettled;
    if (!this.ready) return;
    try {
      await this.#saving;
      await this.library.refresh();
      const {id} = this.current ?? {},
        record = this.library.get(id);
      if (record && record.updated !== this.#seen && free()) {
        await this.#load(record, () => free() && this.current?.id === id);
      }
    } catch (e) {
      console.error(e); // the canvas still shows the older version, and saving it makes a copy
    }
    this.notify();
  }

  /** Clears the easel for another painting: saves a real one, drops an untouched one. False means stay. */
  async setAside() {
    if (this.busy) return false;
    if (!this.painting.touched) return true; // nothing on it yet, so the new start can take its place
    this.busy = true;
    try {
      const saved = await this.save(),
        old = this.current;
      if (saved) this.current = null;
      else this.say(this.unsaved || 'The paintings are still loading. Try again in a moment.', true);
      if (saved && old) this.library.compact(old.id).catch(() => {});
      return saved;
    } finally {
      this.busy = false;
    }
  }

  /** Puts a saved painting on the easel and gives its record. */
  async open(id: string): Promise<PaintingRecord | null> {
    if (this.busy || id === this.current?.id) return null;
    await this.save(); // first, because it changes what `current` and `#seen` are
    const old = this.current,
      seen = this.#seen,
      untouched = !this.painting.touched;
    if (!(await this.setAside())) return null;
    this.busy = true;
    try {
      clearTimeout(this.#timer);
      await this.#saving;
      this.#dirty = false;
      await this.library.refresh();
      const record = this.library.get(id);
      if (!record) throw new Error('This painting was deleted in another tab');
      await this.#load(record);
      if (old && untouched)
        this.library.removeBlank(old.id).then(
          () => this.notify(),
          e => console.error(e),
        );
      return record;
    } catch (e) {
      // the old painting is still on the easel
      this.current = old;
      this.#seen = seen;
      this.#problem(e, 'Not opened');
      return null;
    } finally {
      this.busy = false;
      this.notify();
    }
  }

  /** Deletes for good. If it was on the easel, the latest other painting takes its place; null means there is none. */
  async remove(id: string): Promise<PaintingRecord | null> {
    const unsaved = this.#dirty;
    try {
      if (id === this.current?.id) {
        clearTimeout(this.#timer);
        await this.#saving;
        this.#dirty = false;
      }
      await this.library.remove(id);
      await this.library.refresh();
      if (id !== this.current?.id) return this.current;
      this.current = null;
      const next = this.library.latest ?? null;
      try {
        if (next && (await this.#load(next))) return next;
      } catch (e) {
        this.#problem(e, 'Not opened');
      }
      this.painting.start(LESSON_START);
      return null;
    } catch (e) {
      this.#problem(e, 'Not deleted');
      if (unsaved) this.#changed();
      return this.current;
    } finally {
      this.notify();
    }
  }

  /** For the Paintings screen. */
  #picture() {
    return this.painting.smallPicture('image/jpeg', 0.9);
  }

  #continueFrom(record: PaintingRecord) {
    this.current = record;
    this.#seen = record.updated;
    this.settings.set('current', record.id);
    this.#allSaved();
  }

  #allSaved() {
    if (!this.unsaved) return;
    this.unsaved = '';
    this.notify();
  }

  /** Puts a stored painting on the canvas. Gives false if `still` says that it should not replace it any more. */
  async #load(record: PaintingRecord, still = () => true) {
    const pixels = await this.library.pixels(record),
      size = sizeOf(record);
    if (!pixels) throw new Error('This painting could not be read');
    if (!still()) return false;
    this.withoutSaving(() =>
      this.painting.load({...pixels, ...size, ground: record.ground, varnish: knownVarnish(record.varnish), touched: !record.blank}),
    );
    this.#continueFrom(record);
    this.#addPicture(record, pixels).catch(e => console.error(e));
    return true;
  }

  /** A painting that came from version 1 has no picture yet. */
  async #addPicture(record: PaintingRecord, pixels: Pixels) {
    const picture = this.#picture();
    if (!(await this.library.picture(record.id))) await this.library.save(record, pixels, picture);
  }

  #problem(e: unknown, what = 'Not saved') {
    console.error(e);
    const error = e as Partial<Error> | null; // a DOMException or an Error
    const text = isFull(e)
      ? `${what}: browser storage is full. Delete a painting to free space.`
      : `${what}: ${error?.message || 'storage is not available'}`;
    this.say(text, true);
    return text;
  }
}
