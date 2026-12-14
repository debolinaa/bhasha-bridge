import { GoogleGenAI, Type } from '@google/genai'
import type { LanguageCode } from '../../shared/types.ts'
import { parseLlmJson } from '../lib/parseLlmJson.ts'
import type {
  ProviderResult,
  ProviderTranslationDraft,
  TranslationProvider,
  ValidatedTranslateInput,
} from './types.ts'

const LANGUAGE_INSTRUCTIONS: Record<LanguageCode, string> = {
  en: 'English (clear, plain everyday English)',
  hi: 'Hindi in Devanagari script (natural, conversational everyday Hindi — avoid stiff formal/bureaucratic Sanskritised terms)',
  bn: 'Bengali in Bengali script (natural, warm everyday Chalit Bangla — avoid stiff formal prose)',
}

const VALID_CODES = new Set<LanguageCode>(['en', 'hi', 'bn'])

function buildSystemInstruction(): string {
  return [
    'You are BhashaBridge, a careful multilingual communication assistant built for nonprofit organisations sharing important community notices on WhatsApp.',
    '',
    'Your task is to translate and simplify the given announcement into each requested target language.',
    '',
    'LANGUAGE & SIMPLIFICATION RULES:',
    '1. Use warm, clear, natural everyday language that is easy for community members with different literacy levels to read and understand.',
    '2. Break long, formal, or bureaucratic sentences into short, clear sentences.',
    '3. Avoid overly formal or archaic vocabulary. Prefer everyday words community members actually speak.',
    '4. If a target language is the same as the source language, rewrite the announcement into a clearer, simpler plain-language version in that language without losing any facts.',
    '5. Format the translated message cleanly for WhatsApp reading using short paragraphs or line breaks where helpful. Do not wrap the response in markdown code fences or add commentary.',
    '',
    'CRITICAL FACTUAL ACCURACY RULES (NEVER VIOLATE):',
    '1. Preserve EVERY factual detail accurately: dates, days of the week, times, names of people and organisations, venues/addresses/landmarks, phone numbers and contact details, monetary amounts/fees (or that it is free), step-by-step instructions, documents required, and eligibility or important conditions.',
    '2. NEVER invent missing information, numbers, dates, venues, or rules.',
    '3. NEVER drop warnings, conditions, deadlines, or instructions.',
    '4. If any part of the original announcement is ambiguous, preserve the original meaning faithfully rather than guessing.',
  ].join('\n')
}

function buildUserPrompt(input: ValidatedTranslateInput): string {
  const targets = input.targetLanguages
    .map((code) => `- "${code}": ${LANGUAGE_INSTRUCTIONS[code]}`)
    .join('\n')

  const protectedSection =
    input.protectedTerms.length > 0
      ? [
          '',
          'PROTECTED TERMS (preserve exact spelling/numbers where applicable):',
          input.protectedTerms.map((t) => `- ${t}`).join('\n'),
        ].join('\n')
      : ''

  return [
    `Announcement Category: ${input.category}`,
    `Original Language: ${input.sourceLanguage} (${LANGUAGE_INSTRUCTIONS[input.sourceLanguage]})`,
    '',
    'Generate translations for these exact target language codes:',
    targets,
    protectedSection,
    '',
    'ORIGINAL ANNOUNCEMENT TITLE:',
    input.title,
    '',
    'ORIGINAL ANNOUNCEMENT MESSAGE:',
    input.message,
    '',
    'Return valid JSON matching the requested schema with one entry for every target language code listed above.',
  ].join('\n')
}

function isRetryableError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message.toLowerCase() : ''
  return (
    msg.includes('503') ||
    msg.includes('unavailable') ||
    msg.includes('econnreset') ||
    msg.includes('timeout')
  )
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

export class GeminiTranslationProvider implements TranslationProvider {
  readonly name = 'gemini'
  private readonly apiKey: string
  private readonly model: string

  constructor(apiKey: string, model = 'gemini-3.1-flash-lite') {
    this.apiKey = apiKey
    this.model = model
  }

  async translate(input: ValidatedTranslateInput): Promise<ProviderResult> {
    const ai = new GoogleGenAI({ apiKey: this.apiKey })
    let lastError: unknown = null

    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const response = await ai.models.generateContent({
          model: this.model,
          contents: buildUserPrompt(input),
          config: {
            systemInstruction: buildSystemInstruction(),
            temperature: 0.2,
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                translations: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      language: {
                        type: Type.STRING,
                        enum: ['en', 'hi', 'bn'],
                      },
                      translatedTitle: {
                        type: Type.STRING,
                      },
                      translatedMessage: {
                        type: Type.STRING,
                      },
                    },
                    required: ['language', 'translatedTitle', 'translatedMessage'],
                  },
                },
              },
              required: ['translations'],
            },
          },
        })

        const rawText = response.text?.trim() ?? ''
        const parsed = parseLlmJson<{ translations?: unknown }>(rawText)

        if (!Array.isArray(parsed.translations)) {
          throw new Error('INCOMPLETE_AI_RESPONSE')
        }

        const byLang = new Map<LanguageCode, ProviderTranslationDraft>()
        for (const item of parsed.translations) {
          if (!item || typeof item !== 'object') continue
          const rec = item as Record<string, unknown>
          if (
            typeof rec.language === 'string' &&
            VALID_CODES.has(rec.language as LanguageCode) &&
            typeof rec.translatedTitle === 'string' &&
            typeof rec.translatedMessage === 'string'
          ) {
            const title = rec.translatedTitle.trim()
            const msg = rec.translatedMessage.trim()
            if (title && msg) {
              byLang.set(rec.language as LanguageCode, {
                language: rec.language as LanguageCode,
                translatedTitle: title,
                translatedMessage: msg,
              })
            }
          }
        }

        const ordered: ProviderTranslationDraft[] = []
        for (const code of input.targetLanguages) {
          const found = byLang.get(code)
          if (!found) {
            throw new Error(`MISSING_LANGUAGE_RESULT:${code}`)
          }
          ordered.push(found)
        }

        return {
          translations: ordered,
          model: this.model,
          providerName: this.name,
        }
      } catch (err) {
        lastError = err
        if (attempt === 0 && isRetryableError(err)) {
          await sleep(600)
          continue
        }
        throw err
      }
    }

    throw lastError ?? new Error('UPSTREAM_ERROR')
  }
}
