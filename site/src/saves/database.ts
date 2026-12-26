import {DATABASE} from '../data/storage.ts';
import {FREE} from '../data/lessons/index.ts';
import type {PaintingRecord} from './library.ts';
import {settings} from './settings.ts';

/* The IndexedDB database. data/storage.ts names it and its stores.
   Version 1 held a single painting: store "s", key "cv", {a, t, g}. Version 2 moves it in as the first painting. */
const {records, pixels, pictures} = DATABASE.stores;
export const STORES = Object.values(DATABASE.stores);

export const result = <T>(request: IDBRequest<T>) =>
  new Promise<T>((ok, no) => {
    request.onsuccess = () => ok(request.result);
    request.onerror = () => no(request.error);
  });
export const finished = (tx: IDBTransaction) =>
  new Promise<void>((ok, no) => {
    tx.oncomplete = () => ok();
    tx.onabort = tx.onerror = () => no(tx.error);
  });

/* One block per version, so that a visitor with any older version gets every step after it. */
function upgrade(db: IDBDatabase, tx: IDBTransaction, from: number) {
  if (from < 2) {
    db.createObjectStore(records, {keyPath: 'id'});
    db.createObjectStore(pixels);
    db.createObjectStore(pictures);
  }
  if (from === 1) moveFirstPainting(db, tx);
}

function moveFirstPainting(db: IDBDatabase, tx: IDBTransaction) {
  const old = tx.objectStore('s').get('cv');
  old.onsuccess = () => {
    const saved = old.result;
    if (saved?.a && saved.t) {
      const now = Date.now();
      const record: PaintingRecord = {
        id: 'first',
        name: '',
        folder: '',
        lesson: settings.get('lesson') ?? FREE.id,
        step: settings.get('step'),
        created: now,
        updated: now,
        ground: saved.g,
        blank: false,
      };
      tx.objectStore(records).put(record);
      tx.objectStore(pixels).put({colour: saved.a, thick: saved.t}, 'first');
    }
    db.deleteObjectStore('s'); // same transaction: if anything above fails, version 1 stays as it was
  };
}

/** A database that only has plain stores, made on the first visit. */
export function openStores(name: string, version: number, stores: string[]) {
  return new Promise<IDBDatabase>((ok, no) => {
    const request = indexedDB.open(name, version);
    request.onupgradeneeded = () => {
      for (const store of stores) request.result.createObjectStore(store);
    };
    request.onerror = () => no(request.error);
    request.onsuccess = () => {
      request.result.onversionchange = () => request.result.close();
      ok(request.result);
    };
  });
}

/** @param onBlocked called when another tab with an older version of the page holds the database */
export function openDatabase(onBlocked: () => void) {
  return new Promise<IDBDatabase>((ok, no) => {
    const request = indexedDB.open(DATABASE.name, DATABASE.version);
    request.onupgradeneeded = e => upgrade(request.result, request.transaction!, e.oldVersion);
    request.onblocked = onBlocked;
    request.onerror = () => no(request.error);
    request.onsuccess = () => {
      request.result.onversionchange = () => request.result.close();
      ok(request.result);
    };
  });
}
