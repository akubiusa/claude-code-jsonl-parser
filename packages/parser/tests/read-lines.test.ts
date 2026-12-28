import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import { mkdtemp, writeFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { readJsonlRawLines } from '../src/read-lines'
import { parseJsonlFile, parseJsonlFileStream } from '../src/parse'
import type { ParsedLine } from '../src/generated/types'

let dir: string
beforeAll(async () => {
  dir = await mkdtemp(path.join(tmpdir(), 'ccjsonl-lines-'))
})
afterAll(async () => {
  await rm(dir, { recursive: true, force: true })
})

async function write(content: string): Promise<string> {
  const file = path.join(dir, 'a.jsonl')
  await writeFile(file, content, 'utf8')
  return file
}

async function read(content: string): Promise<string[]> {
  const out: string[] = []
  const lines = readJsonlRawLines(await write(content))
  for await (const line of lines) {
    out.push(line)
  }
  return out
}

describe('readJsonlRawLines', () => {
  it('splits on \\n and \\r\\n only, keeping blank lines', async () => {
    expect(await read('a\r\n\nb\rc\u2028d\u2029e\n')).toEqual([
      'a',
      '',
      'b\rc\u2028d\u2029e',
    ])
  })

  it('handles a missing final newline and an empty file', async () => {
    expect(await read('a\nb')).toEqual(['a', 'b'])
    expect(await read('')).toEqual([])
  })

  it('joins a multibyte line spanning several chunks', async () => {
    const long = 'あ'.repeat(100_000)
    expect(await read(`x\n${long}\ny\n`)).toEqual(['x', long, 'y'])
  })

  it('rejects with the raw Node error for a missing file', async () => {
    const lines = readJsonlRawLines(path.join(dir, 'missing'))
    await expect(lines[Symbol.asyncIterator]().next()).rejects.toMatchObject({
      code: 'ENOENT',
    })
  })
})

describe('U+2028 / U+2029 inside a JSON string', () => {
  const content = `${JSON.stringify({ type: 'x', v: 'a\u2028b\u2029c' })}\n{"type":"y"}\n`
  const expected = [
    { _kind: 'unknown', lineNumber: 1 },
    { _kind: 'unknown', lineNumber: 2 },
  ]

  it('is one line for parseJsonlFile and parseJsonlFileStream', async () => {
    const file = await write(content)
    const result = await parseJsonlFile(file)
    expect(result.unwrapOr([])).toMatchObject(expected)

    const streamed: ParsedLine[] = []
    // eslint-disable-next-line unicorn/prefer-array-from-async -- Array.fromAsync is ES2024; the lib target is ES2023
    for await (const line of parseJsonlFileStream(file)) streamed.push(line)
    expect(streamed).toMatchObject(expected)
  })
})
