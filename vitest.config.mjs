import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  resolve: {
    // Resolve the workspace packages from source so tests do not depend on their
    // build output (CI runs lint and test in parallel, before dist/ exists).
    alias: {
      'claude-code-jsonl-parser': fileURLToPath(
        new URL('packages/parser/src/index.ts', import.meta.url)
      ),
      'claude-code-jsonl-generator': fileURLToPath(
        new URL('packages/generator/src/index.ts', import.meta.url)
      ),
    },
  },
})
