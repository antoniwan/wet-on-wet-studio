/* Something the page can watch. notify() tells every watcher that the state changed. */
export class Observable {
  #watchers = new Set<() => void>();
  #version = 0;

  /** Goes up with every change. React compares it to know when to draw again: see ui/use-watch.ts. */
  get version() {
    return this.#version;
  }

  // a function property, because React gets it without the object
  subscribe = (fn: () => void) => {
    this.#watchers.add(fn);
    return () => {
      this.#watchers.delete(fn);
    };
  };
  notify() {
    this.#version++;
    for (const fn of this.#watchers) fn();
  }
}
