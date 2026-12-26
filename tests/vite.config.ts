import react from '@vitejs/plugin-react';
import {defineConfig} from 'vite';

/* Serves the source to tests/check.py, so that tests can import single modules. The pages are at /site/. */
export default defineConfig({
  root: `${import.meta.dirname}/..`,
  publicDir: 'site/public',
  plugins: [react()],
  server: {host: '127.0.0.1', hmr: false, watch: null},
  optimizeDeps: {include: ['react', 'react/jsx-runtime', 'react/jsx-dev-runtime', 'react-dom/client']},
});
