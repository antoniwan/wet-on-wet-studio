import {$} from './dom.js';

const SHOW_MS = 2400;
let timer;

/** A short message on the canvas. An empty one clears it.   @param stay leave it up until the next message */
export function say(text, stay = false) {
  const box = $('say');
  box.textContent = text;
  box.hidden = !text;
  clearTimeout(timer);
  if (text && !stay)
    timer = setTimeout(
      () => {
        box.hidden = true;
      },
      Math.max(SHOW_MS, text.length * 60),
    );
}
