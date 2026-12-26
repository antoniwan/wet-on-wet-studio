import {useSyncExternalStore} from 'react';
import type {Observable} from '../observable.ts';

/** Draws the component again whenever the object calls notify(). Read the state from the object itself. */
export const useWatch = (observable: Observable) => useSyncExternalStore(observable.subscribe, () => observable.version);
