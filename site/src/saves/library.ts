import {DATABASE} from '../data/storage.ts';
import {CANVAS, type Size} from '../data/canvas.ts';
import {finished, openDatabase, result, STORES} from './database.ts';
import type {VarnishId} from '../data/varnish.ts';
import type {DryPaint} from '../engine/index.ts';
import type {Pixels} from '../studio/painting.ts';
import {pack, packDry, toStore, unpack, type StoredDry, type StoredPixels} from './packing.ts';

const {records, pixels: paint, pictures} = DATABASE.stores;

const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8); // randomUUID needs https

/** Where the dry paint of a painting is, in the same store as its wet paint. */
const dryKey = (id: string) => `${id}.dry`;

/** Everything about a painting except the paint. A folder is just a name, so an empty one disappears by itself. */
export interface PaintingRecord {
  id: string;
  name: string;
  folder: string;
  lesson: string;
  step: number;
  /** how many steps of the lesson have been painted. Missing on older paintings. */
  reached?: number;
  created: number;
  updated: number;
  ground: string;
  blank: boolean;
  /** Missing on paintings from before there was varnish. */
  varnish?: VarnishId | null;
  /** px. Missing on paintings from before sizes could be chosen. */
  width?: number;
  height?: number;
}

export const sizeOf = ({width = CANVAS.width, height = CANVAS.height}: PaintingRecord): Size => ({width, height});

/* Every saved painting. Records stay in memory; paint and pictures are read when needed. Another tab may change the
   database at any time, so each write checks what is stored inside its own transaction. */
export class Library {
  #db: IDBDatabase | null = null;
  #records = new Map<string, PaintingRecord>();
  #dry: {id: string; paint: DryPaint | null} | null = null; // the dry paint that is stored for the painting saved or read last

  async open(onBlocked: () => void) {
    this.#db = await openDatabase(onBlocked);
    await this.refresh();
  }

  /** Reads the list again, to include what other tabs changed. */
  async refresh() {
    if (!this.#db) return;
    const stored = await result<PaintingRecord[]>(this.#db.transaction(records).objectStore(records).getAll());
    this.#records = new Map(stored.map(r => [r.id, r]));
  }

  get all() {
    return [...this.#records.values()];
  }
  /** The painting painted on last, or undefined. */
  get latest(): PaintingRecord | undefined {
    return this.all.sort((a, b) => b.updated - a.updated)[0];
  }
  get(id: string | null | undefined) {
    return id == null ? undefined : this.#records.get(id);
  }

  create() {
    const now = Date.now();
    return {id: newId(), name: '', folder: '', created: now, updated: now, blank: true};
  }

  /** Writes a painting whole. All of it lands or none of it. If another tab has painted on it since `seen`, this version
      becomes a separate painting, so neither is lost. Gives the record as it was saved.
      @param seen the `updated` time of the version this one continues from */
  async save(record: PaintingRecord, pixels: Pixels, picture: string, seen = record.updated) {
    const tx = this.#write(),
      paintings = tx.objectStore(records),
      stored: IDBRequest<PaintingRecord | undefined> = paintings.get(record.id);
    let saved = record;
    stored.onsuccess = () => {
      const there = stored.result;
      if (there) {
        const {id, name, folder} = there;
        saved = there.updated === seen ? {...record, name, folder} : {...record, id: newId(), name: name && `${name} (copy)`, folder};
        if (saved.id !== id) this.#records.set(id, there);
      }
      paintings.put(saved);
      const store = tx.objectStore(paint),
        {dry} = pixels;
      store.put(toStore(pixels), saved.id);
      if (!dry) store.delete(dryKey(saved.id));
      else if (!there || this.#dry?.id !== saved.id || this.#dry.paint !== dry) store.put(dry satisfies StoredDry, dryKey(saved.id));
      tx.objectStore(pictures).put(picture, saved.id);
    };
    await finished(tx);
    this.#dry = {id: saved.id, paint: pixels.dry};
    this.#records.set(saved.id, saved);
    return saved;
  }

  /** Changes a name or a folder. The date it was painted stays. */
  async edit(id: string, changes: Partial<PaintingRecord>) {
    const tx = this.#write(),
      paintings = tx.objectStore(records),
      stored: IDBRequest<PaintingRecord | undefined> = paintings.get(id);
    let record: PaintingRecord | undefined;
    stored.onsuccess = () => {
      if (stored.result) paintings.put((record = {...stored.result, ...changes}));
    };
    await finished(tx);
    if (record) this.#records.set(id, record);
    else this.#records.delete(id); // deleted in another tab
  }
  async renameFolder(from: string, to: string) {
    for (const r of this.all) if (r.folder === from) await this.edit(r.id, {folder: to});
  }

  async remove(id: string) {
    const tx = this.#write();
    for (const store of STORES) tx.objectStore(store).delete(id);
    tx.objectStore(paint).delete(dryKey(id));
    await finished(tx);
    this.#records.delete(id);
  }

  /** Removes a painting only if nothing has been painted on it, in any tab. */
  async removeBlank(id: string) {
    await this.refresh();
    if (this.get(id)?.blank) await this.remove(id);
  }

  /** The paint of a painting, or null if it is missing or damaged. */
  async pixels(record: PaintingRecord) {
    const [stored, dry] = await this.#readPaint(record.id),
      pixels = stored ? await unpack(stored, sizeOf(record), dry) : null;
    if (pixels) this.#dry = {id: record.id, paint: pixels.dry};
    return pixels;
  }
  picture(id: string) {
    return this.#read<string>(pictures, id);
  }

  /** Packs a painting that was put away, unless it has been painted on again meanwhile. */
  async compact(id: string) {
    const updated = this.get(id)?.updated,
      [pixels, dry] = await this.#readPaint(id),
      packed = pixels && (await pack(pixels)),
      packedDry = dry && (await packDry(dry));
    if (!packed && !packedDry) return;
    const tx = this.#write(),
      current: IDBRequest<PaintingRecord | undefined> = tx.objectStore(records).get(id);
    current.onsuccess = () => {
      if (current.result?.updated !== updated) return;
      if (packed) tx.objectStore(paint).put(packed, id);
      if (packedDry) tx.objectStore(paint).put(packedDry, dryKey(id));
    };
    await finished(tx);
  }

  /** Both in one transaction, so that they belong together. */
  #readPaint(id: string) {
    const store = this.#open.transaction(paint).objectStore(paint);
    return Promise.all([result<StoredPixels | undefined>(store.get(id)), result<StoredDry | undefined>(store.get(dryKey(id)))]);
  }
  #read<T>(store: string, id: string) {
    return result<T | undefined>(this.#open.transaction(store).objectStore(store).get(id));
  }
  #write() {
    return this.#open.transaction(STORES, 'readwrite');
  }
  get #open() {
    if (!this.#db) throw new Error('Saving is not available in this browser');
    return this.#db;
  }
}
