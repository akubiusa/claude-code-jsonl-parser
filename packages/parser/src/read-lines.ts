import { createReadStream } from 'node:fs'

function stripCr(line: string): string {
  return line.endsWith('\r') ? line.slice(0, -1) : line
}

/**
 * Asynchronous iterator over the raw lines of a JSONL file, split on `\n` only (one trailing `\r` is removed).
 * Node's `readline` module is not used because it also splits on U+2028 / U+2029, which are legal inside a JSON string.
 *
 * Blank lines are yielded too. An I/O error is thrown as the original Node error.
 * Memory is bounded by the longest line plus one stream chunk.
 *
 * @param path - JSONL file path
 */
export async function* readJsonlRawLines(path: string): AsyncIterable<string> {
  // Pieces of the current line, joined once so that a long line is not rescanned per chunk
  let parts: string[] = []
  const stream = createReadStream(path, { encoding: 'utf8' })
  for await (const chunk of stream as AsyncIterable<string>) {
    const [head = '', ...rest] = chunk.split('\n')
    parts.push(head)
    for (const next of rest) {
      yield stripCr(parts.join(''))
      parts = [next]
    }
  }
  const last = parts.join('')
  if (last !== '') yield stripCr(last)
}
