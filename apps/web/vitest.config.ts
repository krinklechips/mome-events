import { defineConfig } from 'vitest/config';

export default defineConfig({
  esbuild: {
    jsx: 'automatic'
  },
  test: {
    environment: 'jsdom',
    include: ['test/**/*.spec.tsx'],
    setupFiles: ['./vitest.setup.ts']
  }
});
