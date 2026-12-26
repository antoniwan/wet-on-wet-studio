import {useEffect, type RefObject} from 'react';

/** Calls `onResize` when the element changes size, and once at the start. `onResize` must not change between draws. */
export function useResize(element: RefObject<HTMLElement | null>, onResize: () => void) {
  useEffect(() => {
    const observer = new ResizeObserver(onResize);
    if (element.current) observer.observe(element.current);
    return () => observer.disconnect();
  }, [element, onResize]);
}
