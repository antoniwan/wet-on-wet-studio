import react from '@vitejs/plugin-react';
import {readdirSync} from 'node:fs';
import {defineConfig, type Plugin} from 'vite';

const site = `${import.meta.dirname}/site`;

// Stats, the Umami the maker runs for all his sites: on the live site only (Vercel sets VERCEL_ENV to
// "production" for the build of main), so local builds, tests and previews count nothing. No cookies.
// site/privacy.html says what it receives: change both together.
const STATS = {
  host: 'https://antoniwan-stats.vercel.app',
  websiteId: '04151bfd-fdc9-472c-bf9a-b971583ab59f',
  domain: 'sfop.stronghandssoftheart.com',
};
const stats = (): Plugin => ({
  name: 'stats',
  apply: 'build',
  transformIndexHtml: () =>
    process.env.VERCEL_ENV === 'production'
      ? [
          {
            tag: 'script',
            attrs: {
              defer: true,
              src: `${STATS.host}/p.js`,
              'data-website-id': STATS.websiteId,
              'data-domains': STATS.domain,
              'data-do-not-track': 'true',
              'data-errors': 'true',
            },
            injectTo: 'head',
          },
        ]
      : [],
});

export default defineConfig({
  root: site,
  plugins: [react(), stats()],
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
