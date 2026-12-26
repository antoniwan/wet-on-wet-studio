import {DATABASE} from '../data/storage.js';
import {finished, openDatabase, result, STORES} from './database.js';
import {pack, unpack} from './packing.js';

const {records, pixels: paint, pictures} = DATABASE.stores;

const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8); // randomUUID needs https

/* Every saved painting. Records stay in memory; paint and pictures are read when needed. Another tab may change the
   database at any time, so each write checks what is stored inside its own transaction.
   A record: {id, name, folder, lesson, step, created, updated, ground, blank}. A folder is just a name, so an empty
   one disappears by itself. */
export class Library {
  #db = null;
  #records = new Map();

  async open(onBlocked) {
    this.#db = await openDatabase(onBlocked);
    await this.refresh();
  }

  /** Reads the list again, to include what other tabs changed. */
  async refresh() {
    if (!this.#db) return;
    const stored = await result(this.#db.transaction(records).objectStore(records).getAll());
    this.#records = new Map(stored.map(r => [r.id, r]));
  }

  get all() {
    return [...this.#records.values()];
  }
  /** The painting painted on last, or undefined. */
  get latest() {
    return this.all.sort((a, b) => b.updated - a.updated)[0];
  }
  get(id) {
    return this.#records.get(id);
  }

  create() {
    const now = Date.now();
    return {id: newId(), name: '', folder: '', created: now, updated: now, blank: true};
  }

  /** Writes a painting whole. All of it lands or none of it. If another tab has painted on it since `seen`, this version
      becomes a separate painting, so neither is lost. Gives the record as it was saved.
      @param seen the `updated` time of the version this one continues from */
  async save(record, pixels, picture, seen = record.updated) {
    const tx = this.#write(),
      paintings = tx.objectStore(records),
      stored = paintings.get(record.id);
    let saved = record;
    stored.onsuccess = () => {
      const there = stored.result;
      if (there) {
        const {id, name, folder} = there;
        saved = there.updated === seen ? {...record, name, folder} : {...record, id: newId(), name: name && `${name} (copy)`, folder};
        if (saved.id !== id) this.#records.set(id, there);
      }
      paintings.put(saved);
      tx.objectStore(paint).put(pixels, saved.id);
      tx.objectStore(pictures).put(picture, saved.id);
    };
    await finished(tx);
    this.#records.set(saved.id, saved);
    return saved;
  }

  /** Changes a name or a folder. The date it was painted stays. */
  async edit(id, changes) {
    const tx = this.#write(),
      paintings = tx.objectStore(records),
      stored = paintings.get(id);
    let record;
    stored.onsuccess = () => {
      if (stored.result) paintings.put((record = {...stored.result, ...changes}));
    };
    await finished(tx);
    if (record) this.#records.set(id, record);
    else this.#records.delete(id); // deleted in another tab
  }
  async renameFolder(from, to) {
    for (const r of this.all) if (r.folder === from) await this.edit(r.id, {folder: to});
  }

  async remove(id) {
    const tx = this.#write();
    for (const store of STORES) tx.objectStore(store).delete(id);
    await finished(tx);
    this.#records.delete(id);
  }

  /** Removes a painting only if nothing has been painted on it, in any tab. */
  async removeBlank(id) {
    await this.refresh();
    if (this.get(id)?.blank) await this.remove(id);
  }

  async pixels(id) {
    return unpack(await this.#read(paint, id));
  }
  picture(id) {
    return this.#read(pictures, id);
  }

  /** Packs a painting that was put away, unless it has been painted on again meanwhile. */
  async compact(id) {
    const {updated} = this.get(id),
      pixels = await this.#read(paint, id),
      packed = pixels && !pixels.packed && (await pack(pixels));
    if (!packed) return;
    const tx = this.#write(),
      current = tx.objectStore(records).get(id);
    current.onsuccess = () => {
      if (current.result?.updated === updated) tx.objectStore(paint).put(packed, id);
    };
    await finished(tx);
  }

  #read(store, id) {
    return result(this.#db.transaction(store).objectStore(store).get(id));
  }
  #write() {
    if (!this.#db) throw new Error('Saving is not available in this browser');
    return this.#db.transaction(STORES, 'readwrite');
  }
}
