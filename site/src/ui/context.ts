import {createContext, use} from 'react';
import type {StudioApp} from '../create-studio.ts';

export const StudioContext = createContext<StudioApp | null>(null);

/** The studio and what draws it. For every component inside App. */
export function useStudio() {
  const app = use(StudioContext);
  if (!app) throw new Error('useStudio needs a StudioContext around it');
  return app;
}
