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

export const NO_PAINT = 'repeating-linear-gradient(45deg,#3a3a3f 0 5px,#2b2b2f 5px 10px)';
