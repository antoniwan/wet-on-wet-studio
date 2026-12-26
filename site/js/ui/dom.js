export const $ = id => document.getElementById(id);

/** Safe to put inside HTML. Needed for anything the painter typed. */
export const escape = text => String(text).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);

/** Marks one button of a group as pressed. */
export function markPressed(group, isPressed) {
  for (const b of group.children) b.setAttribute('aria-pressed', isPressed(b));
}

/** Rebuilds the inside of an element with `build`. The control that had the focus gets it back, found again by these
    attributes, or else the first of the `otherwise` selectors that can take it. */
export function rebuild(element, attributes, build, otherwise = () => []) {
  const was = element.contains(document.activeElement) ? document.activeElement : null,
    same = attributes
      .filter(a => was?.hasAttribute(a))
      .map(a => `[${a}="${CSS.escape(was.getAttribute(a))}"]`)
      .join('');
  build();
  if (!was) return;
  const next = [same, ...otherwise(was)].filter(Boolean).map(s => element.querySelector(s));
  next.find(e => e && !e.disabled && e.offsetParent)?.focus({preventScroll: true});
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

/** @param range {min, max}, as in data/hold.js */
export const clamp = (v, {min, max}) => Math.max(min, Math.min(max, v));

export const percent = v => Math.round(v * 100) + '%';
/** One degree in radians. */
export const DEGREE = Math.PI / 180;
