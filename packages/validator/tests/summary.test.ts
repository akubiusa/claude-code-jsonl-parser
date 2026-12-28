import { describe, it, expect } from 'vitest'
import { addToSummary, formatSummary, type Summary } from '../src/summary'
import { validateLine, type Finding } from '../src/validate'

function format(...batches: Finding[][]): string[] {
  const summary: Summary = new Map()
  for (const batch of batches) addToSummary(summary, batch)
  return formatSummary(summary)
}

const unknownField = (type: string, field: string): Finding => ({
  type,
  kind: 'unknown-field',
  field,
  message: `unknown field "${field}"`,
})

describe('addToSummary / formatSummary', () => {
  it('counts across calls and sorts types and labels', () => {
    const mismatch = (message: string): Finding => ({
      type: 'assistant',
      kind: 'schema-mismatch',
      field: 'message.id',
      message,
    })
    expect(
      format(
        [unknownField('user', 'z'), unknownField('assistant', 'effort')],
        [unknownField('assistant', 'effort'), mismatch('first')],
        [mismatch('second')]
      )
    ).toEqual([
      '',
      '[assistant] 4 finding(s)',
      '  schema-mismatch message.id: 2 (e.g. first)',
      '  unknown-field effort: 2',
      '',
      '[user] 1 finding(s)',
      '  unknown-field z: 1',
    ])
  })

  it('lists every distinct field', () => {
    const fields = ['a', 'b', 'c', 'd', 'e', 'f', 'g']
    const lines = format(fields.map((f) => unknownField('mode', f)))
    expect(lines.slice(2)).toEqual(
      fields.map((f) => `  unknown-field ${f}: 1`)
    )
  })

  it('folds both no-type messages into one line', () => {
    expect(format(validateLine(1), validateLine({}))).toEqual([
      '',
      '[<no-type>] 2 finding(s)',
      '  no-type: 2',
    ])
  })

  it('keeps an empty-string field apart from the field-less label', () => {
    const lines = format([
      unknownField('mode', ''),
      { type: 'mode', kind: 'unknown-field', message: 'm' },
    ])
    expect(lines.slice(2)).toEqual([
      '  unknown-field: 1',
      '  unknown-field : 1',
    ])
  })
})
