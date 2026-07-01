import { defineConfig } from 'vite';

// LeadX v3 — static single-page prototype.
// app.js is a CLASSIC script (not a module) on purpose: the UI uses inline
// onclick="fn()" handlers throughout, which require functions to live on the
// global scope. Do NOT convert app.js to type="module" without first
// refactoring those handlers to addEventListener — it will break every button.
export default defineConfig({
  root: '.',
  server: {
    port: 5173,
    open: true,
  },
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    target: 'es2020',
  },
});
