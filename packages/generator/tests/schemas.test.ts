import { describe, it, expect } from 'vitest'
import { entrySchemas, knownTypeSchema } from '../src/schemas'
import { readFileSync } from 'node:fs'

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

describe('api-request family schemas', () => {
  it('covers the same types as the parser fixture', () => {
    expect(
      Object.keys(entrySchemas).toSorted((a, b) => a.localeCompare(b))
    ).toEqual(
      fixtureLines
        .map((l) => String(l.type))
        .toSorted((a, b) => a.localeCompare(b))
    )
  })

  it.each(API_REQUEST_CASES)(
    '%s rejects a missing required field',
    (type, required) => {
      const line = fixtureLines.find((l) => l.type === type) ?? {}
      expect(entrySchemas[type].safeParse(line).success).toBe(true)
      expect(
        entrySchemas[type].safeParse(without(line, [required])).success
      ).toBe(false)
    }
  )
})
