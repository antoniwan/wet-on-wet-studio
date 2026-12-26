/* Starts the page: create-studio.ts makes the studio, and React draws the interface around it. */
import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import {createStudio} from './create-studio.ts';
import {App} from './ui/app.tsx';

const app = createStudio();
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App app={app} />
  </StrictMode>,
);
app.studio.openLast();
