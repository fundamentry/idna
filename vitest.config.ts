import { resolve } from 'node:path';

import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: {
    alias: {
      '#project': resolve(import.meta.dirname, 'src'),
    },
  },
  test: {
    include: ['scripts/**/*.test.ts', 'src/**/*.test.ts'],
    setupFiles: ['vitest.setup.ts'],
    coverage: {
      provider: 'v8',
      include: ['scripts/**/*.ts', 'src/**/*.ts'],
      exclude: ['scripts/generate.ts'],
      thresholds: { 100: true },
    },
  },
});
