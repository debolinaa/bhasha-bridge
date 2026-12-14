import type { LanguageCode } from '../../shared/types.ts'
import type {
  ProviderResult,
  ProviderTranslationDraft,
  TranslationProvider,
  ValidatedTranslateInput,
} from './types.ts'

/**
 * Deterministic offline provider inspired by Localization OS's MockProvider.
 * Used exclusively in automated tests or when BHASHABRIDGE_USE_MOCK=1 is explicitly
 * set in local development without API spend. Never silently substitutes for Gemini
 * when a real deployment is missing GEMINI_API_KEY.
 */
export class MockTranslationProvider implements TranslationProvider {
  readonly name = 'mock'

  async translate(input: ValidatedTranslateInput): Promise<ProviderResult> {
    const translations: ProviderTranslationDraft[] = input.targetLanguages.map(
      (lang) => buildMockDraft(lang, input),
    )

    return {
      translations,
      model: 'mock-deterministic-v1',
      providerName: this.name,
    }
  }
}

function buildMockDraft(
  lang: LanguageCode,
  input: ValidatedTranslateInput,
): ProviderTranslationDraft {
  const sentences = input.message
    .split(/(?<=[.!?।])\s+/)
    .map((s) => s.trim())
    .filter(Boolean)
    .join('\n\n')

  if (lang === 'hi') {
    return {
      language: 'hi',
      translatedTitle: `सूचना: ${input.title}`,
      translatedMessage: `[डेमो अनुवाद — कृपया समीक्षा करें]\n\n${sentences}`,
    }
  }

  if (lang === 'bn') {
    return {
      language: 'bn',
      translatedTitle: `ঘোষণা: ${input.title}`,
      translatedMessage: `[ডেমো অনুবাদ — অনুগ্রহ করে যাচাই করুন]\n\n${sentences}`,
    }
  }

  return {
    language: 'en',
    translatedTitle: input.title,
    translatedMessage: sentences,
  }
}
