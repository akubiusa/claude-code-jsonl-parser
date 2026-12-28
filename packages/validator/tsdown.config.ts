import { defineConfig } from 'tsdown'

export default defineConfig({
  entry: ['src/index.ts', 'src/cli.ts'],
  format: ['esm', 'cjs'],
  platform: 'node',
  dts: true,
  clean: true,
  fixedExtension: false,
  outDir: 'dist',
  // Externalize the workspace dependencies (do not bundle them)
  deps: {
    neverBundle: ['claude-code-jsonl-generator', 'claude-code-jsonl-parser'],
  },
})
