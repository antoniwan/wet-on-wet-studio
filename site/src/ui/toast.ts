const SHOW_MS = 2400;

/* The short message on the canvas. One element for the whole visit: screen readers announce a change of text only in an
   element that was already there. It moves into an open dialog, because a dialog covers everything outside it. */
export class Toast {
  readonly element = document.createElement('div');
  #home: Element | null = null; // where it was before a dialog
  #timer: ReturnType<typeof setTimeout> | undefined;

  constructor() {
    this.element.id = 'say';
    this.element.role = 'status';
  }

  /** An empty text clears it.   @param stay leave it up until the next message */
  say = (text: string, stay = false) => {
    const box = this.element,
      dialog = document.querySelector('dialog[open]');
    if (dialog && box.parentElement !== dialog) {
      this.#home ??= box.parentElement;
      dialog.append(box);
      dialog.addEventListener('close', () => this.#home?.append(box), {once: true});
    }
    box.textContent = text;
    clearTimeout(this.#timer);
    if (text && !stay)
      this.#timer = setTimeout(
        () => {
          box.textContent = '';
        },
        Math.max(SHOW_MS, text.length * 60),
      );
  };
}
