import { describe, expect, it } from 'vitest'
import {
  foldTypography,
  normalizeIndicDigits,
  runFactualChecks,
} from '../shared/factualChecks'

describe('normalizeIndicDigits & foldTypography', () => {
  it('converts Devanagari and Bengali digits to ASCII', () => {
    expect(normalizeIndicDigits('१८ मई २०२६, समय ९:३०')).toBe(
      '18 मई 2026, समय 9:30',
    )
    expect(normalizeIndicDigits('১৮ মে ২০২৬, সকাল ৯:৩০')).toBe(
      '18 মে 2026, সকাল 9:30',
    )
  })

  it('folds curly quotes, en-dashes, and non-breaking spaces', () => {
    expect(foldTypography('PM–JAY’s\u00a0Helpline')).toBe("pm-jay's helpline")
  })
})

describe('runFactualChecks', () => {
  const sampleSource =
    'Free Eye Check-up Camp on 18 May 2026 from 9:30 AM to 2:00 PM at Ward 12 Primary School. Registration fee is ₹50. Contact Meena Devi at 98300-41205.'

  it('passes cleanly when Bengali translation preserves all facts using Bengali numerals', () => {
    const bengaliTranslation =
      'বিনামূল্যে চোখ পরীক্ষা শিবির\n\n১৮ মে ২০২৬ তারিখে সকাল ৯:৩০ থেকে দুপুর ২টা পর্যন্ত ১২ নম্বর ওয়ার্ড প্রাইমারি স্কুলে শিবির হবে। রেজিস্ট্রেশন ফি ৫০ টাকা। যোগাযোগ: মীনা দেবী, ৯৮৩০০-৪১২০৫।'

    const result = runFactualChecks({
      sourceText: sampleSource,
      translatedText: bengaliTranslation,
      sourceLanguage: 'en',
      targetLanguage: 'bn',
    })

    expect(result.findings).toEqual([])
    expect(result.checkedCount).toBeGreaterThan(4)
  })

  it('passes cleanly when Hindi translation preserves facts using Devanagari numerals', () => {
    const hindiTranslation =
      'मुफ़्त आँख जाँच शिविर\n\n१८ मई २०२६ को सुबह ९:३० से दोपहर २ बजे तक वार्ड १२ प्राइमरी स्कूल में शिविर होगा। पंजीकरण शुल्क ₹५० है। संपर्क करें: मीना देवी ९८३००४१२०५।'

    const result = runFactualChecks({
      sourceText: sampleSource,
      translatedText: hindiTranslation,
      sourceLanguage: 'en',
      targetLanguage: 'hi',
    })

    expect(result.findings).toEqual([])
  })

  it('flags missing or corrupted phone numbers, times, and fees', () => {
    const corrupted =
      'বিনামূল্যে চোখ পরীক্ষা শিবির ১৮ মে ২০২৬ সকাল ১০:০০ থেকে দুপুর ২টা। ওয়ার্ড ১২ স্কুল। ফি ৫০০ টাকা। যোগাযোগ: ৯৮৩০০-৪১২৯৯।'

    const result = runFactualChecks({
      sourceText: sampleSource,
      translatedText: corrupted,
      sourceLanguage: 'en',
      targetLanguage: 'bn',
    })

    const ids = result.findings.map((f) => f.checkId)
    expect(ids).toContain('phone')
    expect(ids).toContain('time')
    expect(ids).toContain('number')
  })

  it('returns an exact error when translation is empty', () => {
    const result = runFactualChecks({
      sourceText: sampleSource,
      translatedText: '   ',
      sourceLanguage: 'en',
      targetLanguage: 'hi',
    })

    expect(result.findings).toHaveLength(1)
    expect(result.findings[0].checkId).toBe('empty')
    expect(result.findings[0].severity).toBe('error')
  })

  it('warns when target text is identical to source text for a different target language', () => {
    const result = runFactualChecks({
      sourceText: 'Bring your Aadhaar card on Monday.',
      translatedText: 'Bring your Aadhaar card on Monday.',
      sourceLanguage: 'en',
      targetLanguage: 'hi',
    })

    expect(result.findings.some((f) => f.checkId === 'untranslated')).toBe(true)
  })

  it('checks organisation protected / DNT terms only when present in source', () => {
    const result = runFactualChecks({
      sourceText: 'Apply for PM-JAY health card at the camp.',
      translatedText: 'शिविर में स्वास्थ्य कार्ड के लिए आवेदन करें।',
      sourceLanguage: 'en',
      targetLanguage: 'hi',
      protectedTerms: ['PM-JAY', 'UnusedTerm'],
    })

    expect(result.findings).toHaveLength(1)
    expect(result.findings[0].checkId).toBe('protected_term')
    expect(result.findings[0].expected).toBe('PM-JAY')
  })
})
