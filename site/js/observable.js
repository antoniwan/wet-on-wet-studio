/* Something the page can watch. notify() tells every watcher that the state changed. */
export class Observable {
  #watchers = new Set();
  subscribe(fn) {
    this.#watchers.add(fn);
    return () => this.#watchers.delete(fn);
  }
  notify() {
    for (const fn of this.#watchers) fn();
  }
}
