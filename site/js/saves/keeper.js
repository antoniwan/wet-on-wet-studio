import {Observable} from '../observable.js';

const SAVE_AFTER = 900; // ms of quiet before an autosave

/* Keeps the painting on the easel saved, and swaps it for others. */
export class Keeper extends Observable {
  #timer = 0;
  #dirty = false;
  #loading = false;
  #place = {};
  #seen; // `updated` of the stored version that the easel continues from
  #saving = Promise.resolve(true);

  /** @param picture gives a full-size picture of the canvas as a data URL */
  constructor({library, painting, course, settings, picture, say}) {
    super();
    Object.assign(this, {library, painting, course, settings, picture, say});
    this.current = null; // record of the painting on the easel, once it has one
    this.busy = false; // true while paintings are being swapped
    this.ready = false;
    this.unsaved = ''; // why the last save failed, until one succeeds
  }

  /** Opens the library and puts back the last painting, unless painting has already begun. */
  async begin() {
    this.painting.subscribe(() => this.#changed());
    try {
      await this.library.open(() => this.say('Close other tabs of this site to load your paintings', true));
      this.ready = true;
      const last = this.library.get(this.settings.get('current', null)) ?? this.library.all.sort((a, b) => b.updated - a.updated)[0];
      if (last && !this.painting.touched && !this.painting.surface.span) await this.#load(last);
      else if (this.#dirty) this.#changed();
      navigator.storage?.persist?.(); // ask the browser not to clear paintings when space is short
    } catch (e) {
      this.unsaved = this.#problem(e);
    }
    this.notify();
  }

  #changed() {
    if (this.#loading) return;
    this.#dirty = true;
    this.#place = {lesson: this.course.id, step: this.course.index}; // now, not at save time: the lesson may change first
    clearTimeout(this.#timer);
    this.#timer = setTimeout(() => this.save(), SAVE_AFTER);
  }

  /** Saves now if there is anything to save. Gives false if it could not. Saves never overlap. */
  save() {
    return (this.#saving = this.#saving.then(() => this.#save()));
  }

  async #save() {
    clearTimeout(this.#timer);
    if (!this.#dirty) return true;
    if (!this.ready) return false;
    this.#dirty = false;
    const {painting} = this,
      {colour, thick, ground} = painting.settled;
    const seen = this.#seen;
    let record = {
      ...(this.current ?? this.library.create()),
      ...this.library.get(this.current?.id),
      ...this.#place,
      updated: Date.now(),
      ground,
      blank: !painting.touched,
    };
    const {id} = record;
    try {
      record = await this.library.save(record, {colour, thick}, this.picture(), seen);
    } catch (e) {
      this.#dirty = true;
      this.unsaved = this.#problem(e);
      this.notify();
      return false;
    }
    this.unsaved = '';
    this.#continueFrom(record);
    if (record.id !== id && !record.blank)
      this.say('This painting was also changed in another tab. Both versions are saved in Paintings.', true);
    this.notify();
    return true;
  }

  /** Reads the list again after time in another tab, and shows the newer version if that tab painted on this
      painting and there is nothing unsaved here.
      @param idle says whether the canvas may be replaced now */
  async catchUp(idle) {
    const free = () => idle() && this.current && !this.busy && !this.#dirty && !this.painting.surface.span;
    if (!this.ready) return;
    try {
      await this.#saving;
      await this.library.refresh();
      const {id} = this.current ?? {},
        record = this.library.get(id);
      if (record && record.updated !== this.#seen && free()) {
        await this.#load(record, () => free() && this.current.id === id);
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
    const saved = await this.save(),
      old = this.current;
    if (saved) {
      this.current = null;
      this.library.compact(old.id).catch(() => {});
    }
    this.busy = false;
    return saved;
  }

  /** Puts a saved painting on the easel and gives its record. */
  async open(id) {
    if (this.busy || id === this.current?.id) return null;
    const old = this.current,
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
      if (old && untouched) await this.library.removeBlank(old.id);
      return record;
    } catch (e) {
      this.#problem(e);
      return null;
    } finally {
      this.busy = false;
      this.notify();
    }
  }

  /** Deletes for good. If it was on the easel, the latest other painting takes its place; null means there is none. */
  async remove(id) {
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
      const next = this.library.all.sort((a, b) => b.updated - a.updated)[0] ?? null;
      if (next) await this.#load(next);
      else this.painting.start('white');
      return next;
    } catch (e) {
      this.#problem(e);
      return this.current;
    } finally {
      this.notify();
    }
  }

  #continueFrom(record) {
    this.current = record;
    this.#seen = record.updated;
    this.settings.set('current', record.id);
  }

  async #load(record, still = () => true) {
    const pixels = await this.library.pixels(record.id);
    if (pixels?.thick?.length !== this.painting.surface.thick.length) throw new Error('This painting could not be read');
    if (!still()) return;
    this.#loading = true;
    this.painting.load({...pixels, ground: record.ground, touched: !record.blank});
    this.#loading = false;
    this.#continueFrom(record);
    if (!(await this.library.picture(record.id))) await this.library.save(record, pixels, this.picture()); // came from version 1
  }

  #problem(e) {
    console.error(e);
    const text =
      e?.name === 'QuotaExceededError'
        ? 'Not saved: browser storage is full. Delete a painting to free space.'
        : `Not saved: ${e?.message || 'storage is not available'}`;
    this.say(text, true);
    return text;
  }
}
