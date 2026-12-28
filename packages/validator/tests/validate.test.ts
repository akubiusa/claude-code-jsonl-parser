import { readFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, it, expect } from 'vitest'
import { validateLine, aggregateReport, hasFindings } from '../src/validate'

describe('validateLine', () => {
  it('a valid line of a known type has no findings', () => {
    const f = validateLine({ type: 'mode', mode: 'normal', sessionId: 's' })
    expect(f).toHaveLength(0)
  })

  it('detects an unknown type', () => {
    const f = validateLine({ type: 'brand-new', x: 1 })
    expect(f.some((x) => x.kind === 'unknown-type')).toBe(true)
  })

  it.each(['__proto__', 'constructor', 'hasOwnProperty', 'toString'])(
    'reports inherited property name %s as an unknown type',
    (type) => {
      expect(validateLine({ type })).toEqual([
        { type, kind: 'unknown-type', message: `unknown type "${type}"` },
      ])
    }
  )

  it('detects a missing required field', () => {
    const f = validateLine({ type: 'mode', sessionId: 's' })
    expect(f.some((x) => x.kind === 'schema-mismatch')).toBe(true)
  })

  it('detects a type mismatch', () => {
    const f = validateLine({ type: 'pr-link', prNumber: 'no', prRepository: 'r', prUrl: 'u', sessionId: 's', timestamp: 't' })
    expect(f.some((x) => x.kind === 'schema-mismatch')).toBe(true)
  })

  it('reports missing and invalid assistant message fields while tolerating unknown content', () => {
    const message: Record<string, unknown> = {
      id: 'm', type: 'message', role: 'assistant', model: 'c',
      stop_reason: null, stop_sequence: null, stop_details: null, usage: {},
      content: [{ type: 'future' }],
    }
    const base = {
      type: 'assistant', cwd: '/x', entrypoint: 'cli', gitBranch: 'm',
      isSidechain: false, parentUuid: null, sessionId: 's', timestamp: 't',
      userType: 'external', uuid: 'u', version: '1',
    }
    expect(validateLine({ ...base, message })).toEqual([])
    for (const field of ['id', 'type', 'role', 'model', 'stop_reason', 'stop_sequence', 'stop_details', 'usage']) {
      const incomplete = Object.fromEntries(Object.entries(message).filter(([key]) => key !== field))
      expect(validateLine({ ...base, message: incomplete })).toEqual(expect.arrayContaining([
        expect.objectContaining({ kind: 'schema-mismatch', field: `message.${field}` }),
      ]))
    }
    expect(validateLine({ ...base, message: { ...message, stop_reason: 42 } })).toEqual(expect.arrayContaining([
      expect.objectContaining({ kind: 'schema-mismatch', field: 'message.stop_reason' }),
    ]))
  })

  it('detects an unknown field (known type but a key outside the schema)', () => {
    const f = validateLine({ type: 'mode', mode: 'normal', sessionId: 's', brandNewField: 1 })
    expect(f.some((x) => x.kind === 'unknown-field' && x.field === 'brandNewField')).toBe(true)
  })

  it('declares every field of the known-type fixture', () => {
    const fixturePath = path.join(fileURLToPath(new URL('.', import.meta.url)), '..', '..', 'parser', 'tests', 'fixtures', 'all-known-types.jsonl')
    const findings = readFileSync(fixturePath, 'utf8')
      .split('\n')
      .filter((l) => l.trim() !== '')
      .flatMap((l) => validateLine(JSON.parse(l)))
    expect(findings).toEqual([])
  })

  it('detects a wrong type on a newer field', () => {
    const f = validateLine({ type: 'bridge-session', bridgeSessionId: 'b', lastSequenceNum: 1, sessionId: 's', ownerAccountUuid: 1 })
    expect(f).toEqual([expect.objectContaining({ kind: 'schema-mismatch', field: 'ownerAccountUuid' })])
  })

  it('detects a line without a type', () => {
    const f = validateLine({ foo: 1 })
    expect(f.some((x) => x.kind === 'no-type')).toBe(true)
  })
})

describe('aggregateReport / hasFindings', () => {
  it('groups findings by type', () => {
    const report = aggregateReport([
      { type: 'mode', kind: 'unknown-field', field: 'x', message: 'm' },
      { type: 'mode', kind: 'unknown-field', field: 'y', message: 'm' },
      { type: 'brand-new', kind: 'unknown-type', message: 'm' },
    ])
    expect(report.get('mode')?.length).toBe(2)
    expect(report.get('brand-new')?.length).toBe(1)
  })

  it('hasFindings is false when empty and true otherwise', () => {
    expect(hasFindings(new Map())).toBe(false)
    expect(hasFindings(new Map([['mode', [{ type: 'mode', kind: 'no-type', message: 'm' }]]]))).toBe(true)
  })
})

it('detects every finding kind from regressions.jsonl', () => {
  const fixturePath = path.join(fileURLToPath(new URL('.', import.meta.url)), 'fixtures', 'regressions.jsonl')
  const findings = readFileSync(fixturePath, 'utf8')
    .split('\n')
    .filter((l) => l.trim() !== '')
    .flatMap((l) => validateLine(JSON.parse(l)))
  const kinds = new Set(findings.map((f) => f.kind))
  expect(kinds.has('unknown-type')).toBe(true)
  expect(kinds.has('unknown-field')).toBe(true)
  expect(kinds.has('schema-mismatch')).toBe(true)
})

describe('entry types added in #152', () => {
  it('reports no finding for the fixture lines', () => {
    const lines = readFileSync(
      new URL(
        '../../parser/tests/fixtures/all-known-types.jsonl',
        import.meta.url
      ),
      'utf8'
    )
      .split('\n')
      .filter((l) => l !== '')
      .slice(19, 32)
    expect(lines).toHaveLength(13)
    for (const line of lines) {
      expect(validateLine(JSON.parse(line))).toEqual([])
    }
  })
})

const API_REQUEST_CASES = [
  ['api-request', 'requestDigest', ['account', 'base', 'agentId']],
  ['api-request-blob', 'hash', ['agentId']],
  ['api-request-shape', 'shape', ['agentId']],
  ['api-request-route', 'credential', []],
] as const

const fixtureLines = readFileSync(
  new URL('../../parser/tests/fixtures/all-known-types.jsonl', import.meta.url),
  'utf8'
)
  .trim()
  .split('\n')
  .map((line) => JSON.parse(line) as Record<string, unknown>)

const without = (o: Record<string, unknown>, keys: readonly string[]) =>
  Object.fromEntries(Object.entries(o).filter(([k]) => !keys.includes(k)))

describe.each(API_REQUEST_CASES)('validateLine: %s', (type, _, optional) => {
  it('has no findings, with and without the optional fields', () => {
    const line = fixtureLines.find((l) => l.type === type) ?? {}
    expect(validateLine(line)).toEqual([])
    expect(validateLine(without(line, optional))).toEqual([])
  })
})
