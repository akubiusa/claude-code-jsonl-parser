import { readFileSync } from 'node:fs'
import { describe, it, expect } from 'vitest'
import { entrySchemas, knownTypeSchema, KNOWN_TYPES } from '../src/schemas'

const NEW_LINES = readFileSync(
  new URL('../../parser/tests/fixtures/all-known-types.jsonl', import.meta.url),
  'utf8'
)
  .split('\n')
  .filter((l) => l !== '')
  .slice(19)
  .map((l) => JSON.parse(l) as Record<string, unknown> & { type: string })
const OPTIONAL: Record<string, string[] | undefined> = {
  'session-owner': ['via'],
  'data-flow-records': ['snapshot', 'agentId'],
  'data-flow-incomplete': ['agentId'],
}
const without = (o: Record<string, unknown>, keys: string[]) =>
  Object.fromEntries(Object.entries(o).filter(([k]) => !keys.includes(k)))
const requiredKeys = (o: Record<string, unknown> & { type: string }) =>
  Object.keys(o).filter(
    (k) => k !== 'type' && !OPTIONAL[o.type]?.includes(k)
  )

describe('public zod schemas', () => {
  it('the mode schema accepts a valid line and rejects a missing field', () => {
    expect(entrySchemas.mode.safeParse({ type: 'mode', mode: 'normal', sessionId: 's' }).success).toBe(true)
    expect(entrySchemas.mode.safeParse({ type: 'mode', sessionId: 's' }).success).toBe(false)
  })

  it('pr-link requires prNumber as a number', () => {
    const ok = { type: 'pr-link', prNumber: 1, prRepository: 'r', prUrl: 'u', sessionId: 's', timestamp: 't' }
    expect(entrySchemas['pr-link'].safeParse(ok).success).toBe(true)
    expect(entrySchemas['pr-link'].safeParse({ ...ok, prNumber: '1' }).success).toBe(false)
  })

  it('knownTypeSchema returns the schema for the type', () => {
    expect(knownTypeSchema('mode')).toBe(entrySchemas.mode)
    expect(knownTypeSchema('no-such')).toBeUndefined()
  })

  it('assistant requires a message object and the required metadata', () => {
    const ok = {
      type: 'assistant', cwd: '/x', entrypoint: 'cli', gitBranch: 'm',
      isSidechain: false, parentUuid: null, sessionId: 's', timestamp: 't',
      userType: 'external', uuid: 'u', version: '1', message: { role: 'assistant', id: 'm', model: 'c', type: 'message', stop_reason: null, stop_sequence: null, stop_details: null, usage: {}, content: [] },
    }
    expect(entrySchemas.assistant.safeParse(ok).success).toBe(true)
  })

  it('result accepts any value when the result key exists and rejects a missing key', () => {
    const base = { type: 'result', key: 'k', agentId: 'a' }
    expect(entrySchemas.result.safeParse({ ...base, result: null }).success).toBe(true)
    expect(entrySchemas.result.safeParse({ ...base, result: { ok: true } }).success).toBe(true)
    expect(entrySchemas.result.safeParse(base).success).toBe(false)
  })
})

describe('entry types added in #152', () => {
  it('has 32 known types', () => {
    expect(KNOWN_TYPES).toHaveLength(32)
  })

  it.each(NEW_LINES)('$type: declares every field', (line) => {
    const schema = entrySchemas[line.type as keyof typeof entrySchemas]
    expect(Object.keys(schema.shape).toSorted((a, b) => a.localeCompare(b))).toEqual(
      Object.keys(line).toSorted((a, b) => a.localeCompare(b))
    )
    expect(schema.safeParse(line).success).toBe(true)
    expect(
      schema.safeParse(without(line, OPTIONAL[line.type] ?? [])).success
    ).toBe(true)
    for (const key of requiredKeys(line)) {
      expect(schema.safeParse(without(line, [key])).success).toBe(false)
    }
  })
})
