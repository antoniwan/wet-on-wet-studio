/* The "wow-studio" IndexedDB.
     paintings  one small record each, listed on every visit (see library.js)
     pixels     the wet paint, by painting id: {colour, thick} as Float32Arrays, or gzipped as {packed: true, ...}
     pictures   a full-size JPEG data URL, by painting id, for the picker
   Version 1 held a single painting: store "s", key "cv", {a, t, g}. Version 2 moves it in as the first painting. */
const NAME = 'wow-studio',
  VERSION = 2;
export const STORES = ['paintings', 'pixels', 'pictures'];

export const result = request =>
  new Promise((ok, no) => {
    request.onsuccess = () => ok(request.result);
    request.onerror = () => no(request.error);
  });
export const finished = tx =>
  new Promise((ok, no) => {
    tx.oncomplete = () => ok();
    tx.onabort = tx.onerror = () => no(tx.error);
  });

function upgrade(db, tx, from) {
  db.createObjectStore('paintings', {keyPath: 'id'});
  db.createObjectStore('pixels');
  db.createObjectStore('pictures');
  if (from !== 1) return;
  const old = tx.objectStore('s').get('cv');
  old.onsuccess = () => {
    const saved = old.result;
    if (saved?.a && saved.t) {
      const now = Date.now(),
        read = (key, fallback) => {
          try {
            return JSON.parse(localStorage.getItem('wow-' + key)) ?? fallback;
          } catch {
            return fallback;
          }
        };
      tx.objectStore('paintings').put({
        id: 'first',
        name: '',
        folder: '',
        lesson: read('lesson', 'free'),
        step: read('step', 0),
        created: now,
        updated: now,
        ground: saved.g,
        blank: false,
      });
      tx.objectStore('pixels').put({colour: saved.a, thick: saved.t}, 'first');
    }
    db.deleteObjectStore('s'); // same transaction: if anything above fails, version 1 stays as it was
  };
}

/** @param onBlocked called when another tab with an older version of the page holds the database */
export function openDatabase(onBlocked) {
  return new Promise((ok, no) => {
    const request = indexedDB.open(NAME, VERSION);
    request.onupgradeneeded = e => upgrade(request.result, request.transaction, e.oldVersion);
    request.onblocked = onBlocked;
    request.onerror = () => no(request.error);
    request.onsuccess = () => {
      request.result.onversionchange = () => request.result.close();
      ok(request.result);
    };
  });
}
