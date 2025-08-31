import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts', 'src/**/__tests__/**/*.{test,spec}.ts'],
    reporters: 'default',
    globals: false,
    css: false,
    watch: false,
    coverage: {
      provider: 'v8',
      include: ['src/features/theory/**'],
    },
  },
});
