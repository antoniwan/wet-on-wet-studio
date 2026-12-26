import {useSyncExternalStore} from 'react';

/* The opposite of the media query for compact screens in css/layout.css: change them together. */
const wide = matchMedia('(min-width: 941px) and (min-height: 521px)');
const watch = (onChange: () => void) => {
  wide.addEventListener('change', onChange);
  return () => wide.removeEventListener('change', onChange);
};

/** Whether the lesson, the brush and the palette are all on screen beside the canvas. Only there can a panel be closed. */
export const useWide = () => useSyncExternalStore(watch, () => wide.matches);
