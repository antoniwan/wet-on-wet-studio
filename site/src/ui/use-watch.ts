import {useSyncExternalStore} from 'react';
import type {Observable} from '../observable.ts';

/** Draws the component again whenever the object calls notify(). Read the state from the object itself.
    @param shown for what notifies on every frame: gives everything that the component shows of it, in one value. The
    component is then drawn again only when that value is another one */
export const useWatch = (observable: Observable, shown: () => string | number = () => observable.version) =>
  useSyncExternalStore(observable.subscribe, shown);
