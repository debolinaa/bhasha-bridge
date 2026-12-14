import { describe, expect, it } from 'vitest'
import { LlmJsonParseError } from '../server/lib/parseLlmJson'
import type { TranslationProvider } from '../server/providers/types'
import {
  handleTranslateRequest,
  validateTranslateRequest,
} from '../server/translateHandler'

const validPayload = {
  title: 'Free Vaccination Camp',
  message:
    'Free polio drops will be given on Sunday, 24 May at 10:00 AM at Ward 5 Clinic. Call 98300-41205.',
  category: 'Healthcare',
  sourceLanguage: 'en',
  targetLanguages: ['hi', 'bn'],
}

describe('validateTranslateRequest', () => {
  it('rejects missing target languages and short messages', () => {
    expect(
      validateTranslateRequest({ ...validPayload, targetLanguages: [] }).ok,
    ).toBe(false)
    expect(validateTranslateRequest({ ...validPayload, message: 'Hi' }).ok).toBe(
      false,
    )
  })

  it('deduplicates target languages while preserving order', () => {
    const res = validateTranslateRequest({
      ...validPayload,
      targetLanguages: ['bn', 'hi', 'bn'],
    })
    expect(res.ok).toBe(true)
    if (res.ok) {
      expect(res.data.targetLanguages).toEqual(['bn', 'hi'])
    }
  })
})

describe('handleTranslateRequest', () => {
  it('returns 503 MISSING_API_KEY when GEMINI_API_KEY is unset and mock mode is off', async () => {
    const res = await handleTranslateRequest(validPayload, {
      apiKey: '',
      useMock: undefined,
    })
    expect(res.status).toBe(503)
    if ('code' in res.body) {
      expect(res.body.code).toBe('MISSING_API_KEY')
    }
  })

  it('returns structured translations with factualChecks via mock mode', async () => {
    const res = await handleTranslateRequest(validPayload, { useMock: '1' })
    expect(res.status).toBe(200)
    if ('translations' in res.body) {
      expect(res.body.provider).toBe('mock')
      expect(res.body.translations).toHaveLength(2)
      expect(res.body.translations[0].language).toBe('hi')
      expect(res.body.translations[1].language).toBe('bn')
      expect(res.body.translations[0].factualChecks?.findings).toEqual([])
    }
  })

  it('maps truncated JSON errors to 502 TRUNCATED_AI_RESPONSE', async () => {
    const failingProvider: TranslationProvider = {
      name: 'stub',
      async translate() {
        throw new LlmJsonParseError('truncated', true)
      },
    }

    const res = await handleTranslateRequest(validPayload, {
      providerOverride: failingProvider,
    })
    expect(res.status).toBe(502)
    if ('code' in res.body) {
      expect(res.body.code).toBe('TRUNCATED_AI_RESPONSE')
    }
  })
})
