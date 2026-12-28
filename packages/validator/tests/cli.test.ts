import { it, expect, vi } from 'vitest'
import { mkdtemp, writeFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'

it('validates a line containing raw U+2028 as one line', async () => {
  const root = await mkdtemp(path.join(tmpdir(), 'val-sep-'))
  const argv = process.argv
  const exit = vi
    .spyOn(process, 'exit')
    .mockImplementation(() => undefined as never)
  const log = vi.spyOn(console, 'log').mockImplementation(() => undefined)
  vi.spyOn(console, 'error').mockImplementation(() => undefined)
  try {
    await writeFile(
      path.join(root, 'a.jsonl'),
      `${JSON.stringify({ type: 'x', v: 'a\u2028b' })}\n`
    )
    process.argv = ['node', 'cli', root]
    await import('../src/cli')
    await vi.waitFor(() => {
      expect(log).toHaveBeenCalledWith('\n[x] 1 finding(s)')
      expect(exit).toHaveBeenCalledWith(1)
    })
  } finally {
    process.argv = argv
    vi.restoreAllMocks()
    await rm(root, { recursive: true, force: true })
  }
})
