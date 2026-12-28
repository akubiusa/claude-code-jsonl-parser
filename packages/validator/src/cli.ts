#!/usr/bin/env node
import { createReadStream } from 'node:fs'
import { createInterface } from 'node:readline'
import { collectJsonl } from './collect-jsonl'
import { addToSummary, formatSummary, type Summary } from './summary'
import { validateLine } from './validate'

async function main(): Promise<void> {
  const corpus = process.argv[2]
  if (!corpus) {
    console.error('Usage: claude-code-jsonl-validator <corpus-dir>')
    process.exit(2)
  }

  const summary: Summary = new Map()
  const files = await collectJsonl(corpus)
  for (const file of files) {
    const rl = createInterface({
      input: createReadStream(file, { encoding: 'utf8' }),
      crlfDelay: Infinity,
    })
    for await (const raw of rl) {
      if (raw.trim() === '') continue
      let obj: unknown
      try {
        obj = JSON.parse(raw)
      } catch {
        continue // Syntax errors are the parser's concern; ignore them here
      }
      addToSummary(summary, validateLine(obj))
    }
  }

  for (const line of formatSummary(summary)) console.log(line)

  if (summary.size > 0) {
    console.error('\nRegression detected. See findings above.')
    process.exit(1)
  }
  console.log('\nNo regressions. All lines match known schemas.')
}

main().catch((error: unknown) => {
  console.error(error)
  process.exit(1)
})
