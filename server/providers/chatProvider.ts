import { GoogleGenAI, Type } from '@google/genai'
import type { LanguageCode } from '../../shared/types.ts'
import {
  buildAssistantContents,
  buildAssistantSystemInstruction,
  type AssistantPromptContext,
} from '../lib/assistantPrompt.ts'
import { parseLlmJson } from '../lib/parseLlmJson.ts'

export interface ChatProviderOutput {
  reply: string
  responseLanguage: LanguageCode
  sourceIds: string[]
  suggestedFollowUps: string[]
  answeredFromKnowledge: boolean
  model: string
  providerName: string
}

export interface ChatProvider {
  readonly name: string
  reply(context: AssistantPromptContext): Promise<ChatProviderOutput>
}

const VALID_LANGS = new Set<LanguageCode>(['en', 'hi', 'bn'])

function isRetryable(err: unknown): boolean {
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

export class GeminiChatProvider implements ChatProvider {
  readonly name = 'gemini'
  private readonly apiKey: string
  private readonly model: string

  constructor(apiKey: string, model = 'gemini-3.1-flash-lite') {
    this.apiKey = apiKey
    this.model = model
  }

  async reply(context: AssistantPromptContext): Promise<ChatProviderOutput> {
    const ai = new GoogleGenAI({ apiKey: this.apiKey })
    let lastError: unknown = null

    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const response = await ai.models.generateContent({
          model: this.model,
          contents: buildAssistantContents(context),
          config: {
            systemInstruction: buildAssistantSystemInstruction(context),
            temperature: 0.25,
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                reply: { type: Type.STRING },
                responseLanguage: {
                  type: Type.STRING,
                  enum: ['en', 'hi', 'bn'],
                },
                sourceIds: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                },
                suggestedFollowUps: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                },
                answeredFromKnowledge: { type: Type.BOOLEAN },
              },
              required: [
                'reply',
                'responseLanguage',
                'sourceIds',
                'suggestedFollowUps',
                'answeredFromKnowledge',
              ],
            },
          },
        })

        const rawText = response.text?.trim() ?? ''
        const parsed = parseLlmJson<{
          reply?: unknown
          responseLanguage?: unknown
          sourceIds?: unknown
          suggestedFollowUps?: unknown
          answeredFromKnowledge?: unknown
        }>(rawText)

        if (typeof parsed.reply !== 'string' || !parsed.reply.trim()) {
          throw new Error('EMPTY_CHAT_REPLY')
        }

        const responseLanguage: LanguageCode =
          typeof parsed.responseLanguage === 'string' &&
          VALID_LANGS.has(parsed.responseLanguage as LanguageCode)
            ? (parsed.responseLanguage as LanguageCode)
            : (context.ragContext?.detectedUserLanguage ??
                context.selectedLanguage)

        const sourceIds = Array.isArray(parsed.sourceIds)
          ? parsed.sourceIds.filter((s): s is string => typeof s === 'string')
          : []

        const suggestedFollowUps = Array.isArray(parsed.suggestedFollowUps)
          ? parsed.suggestedFollowUps
              .filter((q): q is string => typeof q === 'string')
              .map((q) => q.trim())
              .filter((q) => q.length >= 4 && q.length <= 140)
              .slice(0, 3)
          : []

        return {
          reply: parsed.reply.trim(),
          responseLanguage,
          sourceIds,
          suggestedFollowUps,
          answeredFromKnowledge: Boolean(parsed.answeredFromKnowledge),
          model: this.model,
          providerName: this.name,
        }
      } catch (err) {
        lastError = err
        if (attempt === 0 && isRetryable(err)) {
          await sleep(600)
          continue
        }
        throw err
      }
    }

    throw lastError ?? new Error('UPSTREAM_ERROR')
  }
}

/**
 * Deterministic mock chat provider for automated unit tests or explicit
 * BHASHABRIDGE_USE_MOCK=1 offline runs. Never substitutes silently for Gemini.
 */
export class MockChatProvider implements ChatProvider {
  readonly name = 'mock'

  async reply(context: AssistantPromptContext): Promise<ChatProviderOutput> {
    const topKb = context.ragContext?.retrievedKnowledgeChunks[0]
    const topAnn = context.ragContext?.retrievedAnnouncementChunks[0]
    const first = context.publishedEntries[0]
    const firstUpdate = context.activeUpdates[0]
    const lowerQ = context.userMessage.toLowerCase()
    const targetLang =
      context.ragContext?.detectedUserLanguage ?? context.selectedLanguage

    if (lowerQ.includes('registration fee') || lowerQ.includes('fee')) {
      return {
        reply: `Our approved information does not specify a registration fee. Please contact ${
          first?.contactDetails || context.organisationName || 'the organisation'
        } directly to confirm.`,
        responseLanguage: targetLang,
        sourceIds: [],
        suggestedFollowUps: ['Who is eligible?', 'How do I register?'],
        answeredFromKnowledge: false,
        model: 'mock-chat-v1',
        providerName: this.name,
      }
    }

    if (
      (topAnn || firstUpdate) &&
      (lowerQ.includes('announcement') ||
        lowerQ.includes('upcoming') ||
        lowerQ.includes('event') ||
        lowerQ.includes('camp'))
    ) {
      const targetUpdate = topAnn
        ? context.activeUpdates.find((u) => u.id === topAnn.sourceId) ?? firstUpdate
        : firstUpdate
      return {
        reply: targetUpdate
          ? `${targetUpdate.title}: ${targetUpdate.message}`
          : 'No active community announcements found.',
        responseLanguage: targetLang,
        sourceIds: targetUpdate ? [targetUpdate.id] : [],
        suggestedFollowUps: ['Where is it located?', 'What documents are needed?'],
        answeredFromKnowledge: Boolean(targetUpdate),
        model: 'mock-chat-v1',
        providerName: this.name,
      }
    }

    if (topKb) {
      return {
        reply: topKb.text,
        responseLanguage: targetLang,
        sourceIds: [topKb.sourceId],
        suggestedFollowUps: [
          'Who is eligible?',
          'What documents are required?',
          'How do I register?',
        ],
        answeredFromKnowledge: true,
        model: 'mock-chat-v1',
        providerName: this.name,
      }
    }

    return {
      reply: first
        ? `${first.title}: ${first.description}${
            first.locationAndHours ? ` (${first.locationAndHours})` : ''
          }`
        : firstUpdate
          ? `${firstUpdate.title}: ${firstUpdate.message}`
          : 'I do not have approved information on this topic yet.',
      responseLanguage: targetLang,
      sourceIds: first ? [first.id] : firstUpdate ? [firstUpdate.id] : [],
      suggestedFollowUps: first
        ? ['Who is eligible?', 'What documents are required?', 'How do I register?']
        : [],
      answeredFromKnowledge: Boolean(first || firstUpdate),
      model: 'mock-chat-v1',
      providerName: this.name,
    }
  }
}
