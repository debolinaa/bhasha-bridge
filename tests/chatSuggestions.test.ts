import { describe, expect, it } from 'vitest'
import {
  buildFollowUpSuggestions,
  LANGUAGE_SWITCH_PROMPTS,
} from '../src/lib/chatSuggestions'
import {
  buildRetrievalQuery,
  detectMessageLanguage,
} from '../server/lib/ragRetriever'

describe('buildFollowUpSuggestions', () => {
  const sampleFollowUps = [
    'What documents are required?',
    'How do I register my child?',
    'Can I visit on Saturday?',
  ]

  it('includes natural Bengali and Hindi switch chips on turn 1 when English is active and caps at 4 chips', () => {
    const chips = buildFollowUpSuggestions(
      sampleFollowUps,
      'en',
      ['en', 'hi', 'bn'],
      1,
    )

    expect(chips.length).toBeLessThanOrEqual(4)
    expect(chips.filter((c) => !c.isLanguageSwitch)).toHaveLength(2)

    const switches = chips.filter((c) => c.isLanguageSwitch)
    expect(switches).toHaveLength(2)
    expect(switches.map((c) => c.language)).toEqual(['bn', 'hi'])
    expect(switches[0].text).toBe('বাংলায় বলবেন?')
    expect(switches[1].text).toBe('हिंदी में समझाएँगे?')
  })

  it('never suggests the currently active language', () => {
    for (const active of ['en', 'hi', 'bn'] as const) {
      for (let turn = 1; turn <= 6; turn++) {
        const chips = buildFollowUpSuggestions(
          sampleFollowUps,
          active,
          ['en', 'hi', 'bn'],
          turn,
        )
        const switchLangs = chips
          .filter((c) => c.isLanguageSwitch)
          .map((c) => c.language)
        expect(switchLangs).not.toContain(active)
      }
    }
  })

  it('rotates selection count and phrasings across consecutive turns without repeating every language every turn', () => {
    const turn1 = buildFollowUpSuggestions(sampleFollowUps, 'en', ['en', 'hi', 'bn'], 1)
    const turn2 = buildFollowUpSuggestions(sampleFollowUps, 'en', ['en', 'hi', 'bn'], 2)
    const turn3 = buildFollowUpSuggestions(sampleFollowUps, 'en', ['en', 'hi', 'bn'], 3)

    const switches1 = turn1.filter((c) => c.isLanguageSwitch)
    const switches2 = turn2.filter((c) => c.isLanguageSwitch)
    const switches3 = turn3.filter((c) => c.isLanguageSwitch)

    expect(switches1).toHaveLength(2)
    expect(switches2).toHaveLength(1)
    expect(switches3).toHaveLength(1)
    expect(switches2[0].language).not.toBe(switches3[0].language)

    // Both alternate Bengali & Hindi phrasings surface across turns
    const seenTexts = new Set(
      [...switches1, ...switches2, ...switches3].map((c) => c.text),
    )
    expect(seenTexts.has(LANGUAGE_SWITCH_PROMPTS.bn[0])).toBe(true)
    expect(seenTexts.has(LANGUAGE_SWITCH_PROMPTS.bn[1])).toBe(true)
    expect(seenTexts.has(LANGUAGE_SWITCH_PROMPTS.hi[0])).toBe(true)
    expect(seenTexts.has(LANGUAGE_SWITCH_PROMPTS.hi[1])).toBe(true)
  })

  it('respects supportedLanguages subsets and single-language assistants', () => {
    const enBnOnly = buildFollowUpSuggestions(
      sampleFollowUps,
      'en',
      ['en', 'bn'],
      1,
    )
    const switches = enBnOnly.filter((c) => c.isLanguageSwitch)
    expect(switches).toHaveLength(1)
    expect(switches[0].language).toBe('bn')

    const singleLang = buildFollowUpSuggestions(sampleFollowUps, 'en', ['en'], 1)
    expect(singleLang.every((c) => !c.isLanguageSwitch)).toBe(true)
    expect(singleLang).toHaveLength(3)
  })

  it('still offers rotated language-switch chips when assistant returns no topic follow-ups', () => {
    const chips = buildFollowUpSuggestions([], 'bn', ['en', 'hi', 'bn'], 1)
    expect(chips.length).toBe(2)
    expect(chips.every((c) => c.isLanguageSwitch)).toBe(true)
    expect(chips.map((c) => c.language)).toEqual(['hi', 'en'])
  })
})

describe('RAG language-switch context preservation', () => {
  const educationHistory = [
    { role: 'user' as const, content: 'Tell me about the free education programme.' },
    {
      role: 'assistant' as const,
      content:
        'Our Free Education Support Programme supports children aged 6 to 16 at Ward 12 Centre.',
    },
  ]

  it('detects Bengali, Hindi, and English from all natural language-switch prompts', () => {
    for (const prompt of LANGUAGE_SWITCH_PROMPTS.bn) {
      expect(detectMessageLanguage(prompt)).toBe('bn')
    }
    for (const prompt of LANGUAGE_SWITCH_PROMPTS.hi) {
      expect(detectMessageLanguage(prompt)).toBe('hi')
    }
    for (const prompt of LANGUAGE_SWITCH_PROMPTS.en) {
      expect(detectMessageLanguage(prompt)).toBe('en')
    }
  })

  it('preserves prior conversation topic in the retrieval query for short language-switch requests', () => {
    const bnQuery = buildRetrievalQuery('বাংলায় বলবেন?', educationHistory)
    expect(bnQuery.query).toContain('Free Education Support Programme')

    const hiQuery = buildRetrievalQuery('हिंदी में समझाएँगे?', educationHistory)
    expect(hiQuery.query).toContain('Free Education Support Programme')

    const enQuery = buildRetrievalQuery(
      'Could you explain in English?',
      educationHistory,
    )
    expect(enQuery.query).toContain('Free Education Support Programme')
  })
})
