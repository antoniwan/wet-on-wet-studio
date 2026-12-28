const LABELLED = 'button, a, [aria-description]';
const KEY_NAMES: Record<string, string> = {Escape: 'Esc'};

/** Whether the words in a control can be read on the page. The style sheets hide some of them where there is little room. */
function showsWords(control: HTMLElement) {
  const words = control.querySelector<HTMLElement>(':scope > span') ?? control;
  return control.innerText.trim() !== '' && words.offsetWidth > 1 && getComputedStyle(words).fontSize !== '0px';
}

/** What the label of a control says: the same name, description and keys that a screen reader gets. The name is left out
    if the control already shows it. */
function contentOf(control: HTMLElement) {
  const {ariaLabel, ariaDescription: description} = control,
    seen = showsWords(control) ? control.innerText.trim() : '',
    full = ariaLabel ?? (control.matches('button, a') ? control.textContent.trim() : ''),
    name = seen && (!ariaLabel || full.includes(seen)) ? '' : full,
    keys = control.getAttribute('aria-keyshortcuts')?.split(' ') ?? [];
  return name || description ? {name, description, keys: keys.map(key => KEY_NAMES[key] ?? key)} : null;
}

function part(tag: string, text: string) {
  const element = document.createElement(tag);
  element.textContent = text;
  return element;
}

/* The label beside a control under the pointer, or with the keyboard focus. There is one element for the whole page and no
   list of controls: every button gets its label from its own ARIA attributes. The browser puts it above everything else
   (popover) and beside the control (anchor positioning, in css/base.css). There is no wait before it opens, as there is
   with `title`. */
export class HoverLabel {
  readonly #box = document.createElement('div');
  readonly #canPlace = CSS.supports('position-area', 'bottom');
  #control: HTMLElement | null = null; // under the pointer or in focus, also after a press has closed its label

  constructor() {
    this.#box.id = 'label';
    this.#box.popover = 'manual';
    this.#box.ariaHidden = 'true'; // a screen reader has the same words from the control
    document.body.append(this.#box);

    addEventListener('pointerover', e => {
      if (e.pointerType !== 'touch' && !e.buttons) this.#moveTo(e.target);
    });
    document.documentElement.addEventListener('pointerleave', () => this.#moveTo(null));
    addEventListener('focusin', e => {
      if (e.target instanceof Element && e.target.matches(':focus-visible')) this.#moveTo(e.target);
    });
    addEventListener('focusout', () => this.#moveTo(null));
    // capture: some controls keep these events to themselves
    for (const type of ['pointerdown', 'keydown']) addEventListener(type, this.#hide, {capture: true});
  }

  #hide = () => this.#box.hidePopover();

  #moveTo(target: EventTarget | null) {
    const control = target instanceof Element ? target.closest<HTMLElement>(LABELLED) : null;
    if (control === this.#control) return;
    this.#control = control;
    this.#hide();
    const content = control && contentOf(control);
    if (!content) return;
    const {name, description, keys} = content;
    if (!this.#canPlace) {
      control.title = [name, description].filter(Boolean).join('. '); // an older browser shows its own label, after a wait
      return;
    }
    this.#box.replaceChildren(
      ...(name ? [part('b', name)] : []),
      ...keys.map(key => part('kbd', key)),
      ...(description ? [part('p', description)] : []),
    );
    const style = getComputedStyle(control),
      group = style.getPropertyValue('--label-group');
    this.#box.style.setProperty('--label-group', group);
    this.#box.dataset.place = group && (style.getPropertyValue('--label-place') || 'outside');
    this.#box.showPopover({source: control});
  }
}
