export const $ = id => document.getElementById(id);

/** Safe to put inside HTML. Needed for anything the painter typed. */
export const escape = text => String(text).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);

/** Marks one button of a group as pressed. */
export function press(group, isPressed) {
  for (const b of group.children) b.setAttribute('aria-pressed', isPressed(b));
}

/** One click handler for all the buttons inside an element. */
export function onButton(element, fn) {
  element.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (b && element.contains(b)) fn(b);
  });
}

/** Opens a dialog afresh: its returnValue keeps the last answer otherwise. */
export function ask(dialog) {
  dialog.returnValue = '';
  dialog.showModal();
}

export const percent = v => Math.round(v * 100) + '%';
/** One degree in radians. */
export const DEGREE = Math.PI / 180;
