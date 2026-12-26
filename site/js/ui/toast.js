import {$} from './dom.js';

const SHOW_MS = 2400;
let timer;

/** A short message on the canvas. An empty one clears it.   @param stay leave it up until the next message */
export function say(text, stay = false) {
  const box = $('say'),
    place = document.querySelector('dialog[open]') ?? $('frame');
  if (box.parentElement !== place) {
    place.append(box); // a dialog covers everything outside it
    place.addEventListener('close', () => $('frame').append(box), {once: true});
  }
  box.textContent = text;
  clearTimeout(timer);
  if (text && !stay)
    timer = setTimeout(
      () => {
        box.textContent = '';
      },
      Math.max(SHOW_MS, text.length * 60),
    );
}
