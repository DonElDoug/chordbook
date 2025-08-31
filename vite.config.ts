import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: [], // add a setup file later if needed
    include: ['src/**/*.{test,spec}.{ts,tsx,js,jsx}'],
  },
})
