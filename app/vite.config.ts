import { readdirSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { defineConfig } from 'vitest/config';

// One page per chapter: app/<n>/index.html is served at /ou-sde/<n>/.
const chapterPages = Object.fromEntries(
  readdirSync(__dirname).filter(d => /^\d+$/.test(d) && existsSync(resolve(__dirname, d, 'index.html')))
    .map(d => [`chapter${d}`, resolve(__dirname, d, 'index.html')]),
);

export default defineConfig({
  base: './',
  server: { host: true },
  build: { rollupOptions: { input: { contents: resolve(__dirname, 'index.html'), ...chapterPages } } },
  // legacy/ is the original walk, kept as reference only: not built, not tested.
  test: { exclude: ['legacy/**', 'node_modules/**'] },
});
