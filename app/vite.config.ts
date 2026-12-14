import { defineConfig } from 'vitest/config';

export default defineConfig({
  base: './',
  server: { host: true },
  // legacy/ is the original walk, kept as reference only: not built, not tested.
  test: { exclude: ['legacy/**', 'node_modules/**'] },
});
