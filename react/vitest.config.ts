import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  resolve: {
    // same as tsconfig's "@/*" paths, for tests importing components that use it
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  test: {
    environment: 'happy-dom',
    unstubGlobals: true,
    restoreMocks: true,
    clearMocks: true,
  },
})
