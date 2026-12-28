import { defineConfig } from 'vite';

// CSS is left unminified so the build does not depend on an optional native
// minifier binary. The stylesheet is small and loads from the same origin.
export default defineConfig({
  build: {
    cssMinify: false,
  },
  server: {
    host: '127.0.0.1',
    port: 5173,
  },
  preview: {
    host: '127.0.0.1',
    port: 4173,
  },
});
