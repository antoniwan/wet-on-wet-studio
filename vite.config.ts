import react from '@vitejs/plugin-react';
import {readdirSync} from 'node:fs';
import {defineConfig} from 'vite';

const site = `${import.meta.dirname}/site`;

export default defineConfig({
  root: site,
  plugins: [react()],
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    minify: false, // the published code stays readable, and maps lead back to the TypeScript
    cssMinify: false,
    sourcemap: true,
    rolldownOptions: {
      input: readdirSync(site)
        .filter(f => f.endsWith('.html'))
        .map(f => `${site}/${f}`),
    }, // every page
  },
});
