import { describe, expect, it } from 'vitest'
import { LlmJsonParseError, parseLlmJson } from '../server/lib/parseLlmJson'

describe('parseLlmJson', () => {
  it('parses clean JSON directly', () => {
    const data = parseLlmJson<{ ok: boolean }>('{"ok": true}')
    expect(data).toEqual({ ok: true })
  })

  it('extracts JSON wrapped in prose and markdown code fences', () => {
    const raw = [
      'Here is your structured translation output:',
      '```json',
      '{"translations":[{"language":"hi","translatedTitle":"जाँच {शिविर}","translatedMessage":"समय 9:30 AM"}]}',
      '```',
      'Please review before sending.',
    ].join('\n')

    const parsed = parseLlmJson<{ translations: Array<{ language: string }> }>(
      raw,
    )
    expect(parsed.translations).toHaveLength(1)
    expect(parsed.translations[0].language).toBe('hi')
  })

  it('detects truncated JSON responses', () => {
    const truncated = '{"translations":[{"language":"bn","translatedTitle":"শিবির'
    let caught: unknown
    try {
      parseLlmJson(truncated)
    } catch (err) {
      caught = err
    }

    expect(caught).toBeInstanceOf(LlmJsonParseError)
    expect((caught as LlmJsonParseError).truncated).toBe(true)
  })

  it('throws on empty output', () => {
    expect(() => parseLlmJson('   ')).toThrow(LlmJsonParseError)
  })
})
