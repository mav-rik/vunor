import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    // test-dist/ checks the built package: `pnpm test:dist` (runs after `pnpm build`)
    exclude: ['test-dist/**', 'node_modules/**'],
  },
})
