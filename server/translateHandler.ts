import { runFactualChecks } from '../shared/factualChecks.ts'
import type {
  AnnouncementCategory,
  LanguageCode,
  TranslateApiItem,
} from '../shared/types.ts'
import { LlmJsonParseError } from './lib/parseLlmJson.ts'
import { GeminiTranslationProvider } from './providers/geminiProvider.ts'
import { MockTranslationProvider } from './providers/mockProvider.ts'
import type {
  TranslationProvider,
  ValidatedTranslateInput,
} from './providers/types.ts'

export interface ServerTranslateResult {
  status: number
  body:
    | {
        translations: TranslateApiItem[]
        model: string
        provider: string
      }
    | {
        error: string
        code: string
      }
}

const VALID_LANGUAGES = new Set<LanguageCode>(['en', 'hi', 'bn'])

const VALID_CATEGORIES = new Set<AnnouncementCategory>([
  'Education',
  'Healthcare',
  'Community Events',
  'Public Announcements',
  'Important Reminders',
  'Other',
])

const LANGUAGE_LABELS: Record<LanguageCode, string> = {
  en: 'English',
  hi: 'Hindi',
  bn: 'Bengali',
}

function isValidLanguage(value: unknown): value is LanguageCode {
  return typeof value === 'string' && VALID_LANGUAGES.has(value as LanguageCode)
}

export function validateTranslateRequest(
  raw: unknown,
): { ok: true; data: ValidatedTranslateInput } | { ok: false; error: string } {
  if (!raw || typeof raw !== 'object') {
    return { ok: false, error: 'Request body must be a JSON object.' }
  }

  const input = raw as Record<string, unknown>
  const title = typeof input.title === 'string' ? input.title.trim() : ''
  const message = typeof input.message === 'string' ? input.message.trim() : ''
  const category: AnnouncementCategory =
    typeof input.category === 'string' &&
    VALID_CATEGORIES.has(input.category as AnnouncementCategory)
      ? (input.category as AnnouncementCategory)
      : 'Other'

  if (title.length < 3 || title.length > 200) {
    return {
      ok: false,
      error: 'Announcement title must be between 3 and 200 characters.',
    }
  }

  if (message.length < 10 || message.length > 5000) {
    return {
      ok: false,
      error: 'Announcement message must be between 10 and 5000 characters.',
    }
  }

  if (!isValidLanguage(input.sourceLanguage)) {
    return {
      ok: false,
      error: 'Source language must be one of: en, hi, bn.',
    }
  }

  if (
    !Array.isArray(input.targetLanguages) ||
    input.targetLanguages.length === 0
  ) {
    return {
      ok: false,
      error: 'Please select at least one target language.',
    }
  }

  const dedupedTargets: LanguageCode[] = []
  for (const lang of input.targetLanguages) {
    if (!isValidLanguage(lang)) {
      return {
        ok: false,
        error: `Unsupported target language: ${String(lang)}`,
      }
    }
    if (!dedupedTargets.includes(lang)) {
      dedupedTargets.push(lang)
    }
  }

  const protectedTerms = Array.isArray(input.protectedTerms)
    ? input.protectedTerms
        .filter((t): t is string => typeof t === 'string')
        .map((t) => t.trim())
        .filter((t) => t.length > 0 && t.length <= 80)
        .slice(0, 30)
    : []

  return {
    ok: true,
    data: {
      title,
      message,
      category,
      sourceLanguage: input.sourceLanguage,
      targetLanguages: dedupedTargets,
      protectedTerms,
    },
  }
}

export interface TranslateEnv {
  apiKey?: string
  model?: string
  useMock?: string
  providerOverride?: TranslationProvider
}

export async function handleTranslateRequest(
  rawBody: unknown,
  env: TranslateEnv,
): Promise<ServerTranslateResult> {
  const validation = validateTranslateRequest(rawBody)
  if (!validation.ok) {
    return {
      status: 400,
      body: { error: validation.error, code: 'VALIDATION_ERROR' },
    }
  }

  let provider: TranslationProvider
  if (env.providerOverride) {
    provider = env.providerOverride
  } else if (env.useMock === '1' || env.useMock === 'true') {
    provider = new MockTranslationProvider()
  } else {
    const apiKey = env.apiKey?.trim()
    if (!apiKey || apiKey === 'your_gemini_api_key_here') {
      return {
        status: 503,
        body: {
          error:
            'Translation service is not configured yet. Please set the GEMINI_API_KEY environment variable on the server and restart.',
          code: 'MISSING_API_KEY',
        },
      }
    }
    provider = new GeminiTranslationProvider(
      apiKey,
      env.model?.trim() || 'gemini-3.1-flash-lite',
    )
  }

  const req = validation.data

  try {
    const providerResult = await provider.translate(req)
    const sourceCombined = `${req.title}\n\n${req.message}`

    const translations: TranslateApiItem[] = providerResult.translations.map(
      (item) => {
        const translatedCombined = `${item.translatedTitle}\n\n${item.translatedMessage}`
        const factualChecks = runFactualChecks({
          sourceText: sourceCombined,
          translatedText: translatedCombined,
          sourceLanguage: req.sourceLanguage,
          targetLanguage: item.language,
          protectedTerms: req.protectedTerms,
        })

        return {
          language: item.language,
          translatedTitle: item.translatedTitle,
          translatedMessage: item.translatedMessage,
          factualChecks,
        }
      },
    )

    return {
      status: 200,
      body: {
        translations,
        model: providerResult.model,
        provider: providerResult.providerName,
      },
    }
  } catch (err) {
    if (err instanceof LlmJsonParseError) {
      return {
        status: 502,
        body: {
          error: err.truncated
            ? 'The translation response was cut short. Please try generating again.'
            : 'Received an unexpected format from the translation service. Please try again.',
          code: err.truncated ? 'TRUNCATED_AI_RESPONSE' : 'INVALID_AI_JSON',
        },
      }
    }

    const message = err instanceof Error ? err.message : ''
    const lower = message.toLowerCase()

    if (message.startsWith('MISSING_LANGUAGE_RESULT:')) {
      const code = message.split(':')[1] as LanguageCode
      const label = LANGUAGE_LABELS[code] ?? code
      return {
        status: 502,
        body: {
          error: `The translation for ${label} could not be completed. Please try again.`,
          code: 'MISSING_LANGUAGE_RESULT',
        },
      }
    }

    if (message === 'INCOMPLETE_AI_RESPONSE') {
      return {
        status: 502,
        body: {
          error:
            'The translation response was incomplete. Please try generating again.',
          code: 'INCOMPLETE_AI_RESPONSE',
        },
      }
    }

    if (
      lower.includes('api key') ||
      lower.includes('401') ||
      lower.includes('403')
    ) {
      return {
        status: 503,
        body: {
          error:
            'The server Gemini API key appears invalid or lacks permission. Please verify GEMINI_API_KEY in your environment settings.',
          code: 'AUTH_ERROR',
        },
      }
    }

    if (
      lower.includes('429') ||
      lower.includes('quota') ||
      lower.includes('rate')
    ) {
      return {
        status: 429,
        body: {
          error:
            'The translation service is temporarily busy. Please wait a moment and try again.',
          code: 'RATE_LIMITED',
        },
      }
    }

    return {
      status: 502,
      body: {
        error:
          'Unable to reach the translation service right now. Please check your internet connection and try again.',
        code: 'UPSTREAM_ERROR',
      },
    }
  }
}
