import {useLayoutEffect, useRef, type FocusEvent, type RefObject} from 'react';

const usable = (e: HTMLElement) => e.isConnected && e.offsetParent != null && !(e as HTMLButtonElement).disabled;

/** Keeps the keyboard focus inside a part of the page when the control that had it is removed, hidden or disabled.
    The focus goes to the same control if it was drawn again, found by these attributes, or else to the first of the
    `otherwise` selectors that can take it. Put the returned handlers on the element. */
export function useRefocus(element: RefObject<HTMLElement | null>, attributes: string[], otherwise: (was: HTMLElement) => string[]) {
  const last = useRef<HTMLElement | null>(null);

  useLayoutEffect(() => {
    const was = last.current,
      now = document.activeElement;
    if (!was || usable(was) || (now && now !== document.body && now !== was)) return;
    last.current = null;
    const same = attributes
      .filter(a => was.hasAttribute(a))
      .map(a => `[${a}="${CSS.escape(was.getAttribute(a)!)}"]`)
      .join('');
    const next = [same, ...otherwise(was)].filter(Boolean).map(s => element.current?.querySelector<HTMLElement>(s));
    next.find(e => e && usable(e))?.focus({preventScroll: true});
  });

  return {
    onFocus: (e: FocusEvent<HTMLElement>) => {
      last.current = e.target;
    },
    // React reports no blur for a control that it removes, so this is the visitor leaving
    onBlur: (e: FocusEvent<HTMLElement>) => {
      if (usable(e.target)) last.current = null;
    },
  };
}
