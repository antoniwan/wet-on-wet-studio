/* Makes a drawing work as a slider: drag it, or use the arrow keys when it has focus.
   @param read a pointer event and the element's box to a value   @param set takes the new value
   @param shown a value as the whole number that a screen reader gets
   @param fit keeps a value in range   @param step moved by one key press
   Returns a function that updates what a screen reader says. */
export function slider(element, {read, get, set, fit, step, min, max, text, shown = Math.round}) {
  let from = null;
  element.addEventListener('pointerdown', e => {
    if (e.button) return;
    element.setPointerCapture(e.pointerId);
    from = {id: e.pointerId, at: read(e), value: get()};
  });
  element.addEventListener('pointermove', e => {
    if (from?.id !== e.pointerId) return;
    const change = read(e) - from.at;
    if (change) set(fit(from.value + change));
  });
  for (const type of ['pointerup', 'pointercancel']) element.addEventListener(type, () => (from = null));
  element.addEventListener('keydown', e => {
    const by = {ArrowUp: step, ArrowRight: step, ArrowDown: -step, ArrowLeft: -step}[e.key];
    if (!by) return;
    e.preventDefault();
    set(fit(get() + by));
  });
  element.tabIndex = 0;
  element.setAttribute('role', 'slider');
  element.setAttribute('aria-valuemin', shown(min));
  element.setAttribute('aria-valuemax', shown(max));
  return () => {
    element.setAttribute('aria-valuenow', shown(get()));
    element.setAttribute('aria-valuetext', text());
  };
}
