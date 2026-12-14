import type {
  ChatRequestPayload,
  ChatResponsePayload,
} from '@shared/assistantTypes'
import type {
  TranslateRequestPayload,
  TranslateResponsePayload,
} from '@/types/announcement'

export class TranslationApiError extends Error {
  status: number
  code?: string

  constructor(message: string, status: number, code?: string) {
    super(message)
    this.name = 'TranslationApiError'
    this.status = status
    this.code = code
  }
}

export async function generateTranslations(
  payload: TranslateRequestPayload,
): Promise<TranslateResponsePayload> {
  const controller = new AbortController()
  const timeoutId = window.setTimeout(() => controller.abort(), 45000)

  try {
    const response = await fetch('/api/translate', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
      signal: controller.signal,
    })

    let data: unknown = null
    try {
      data = await response.json()
    } catch {
      // Non-JSON response
    }

    if (!response.ok) {
      const errObj = (data ?? {}) as { error?: string; code?: string }
      throw new TranslationApiError(
        errObj.error ||
          'Unable to generate translations right now. Please try again.',
        response.status,
        errObj.code,
      )
    }

    const parsed = data as Partial<TranslateResponsePayload>
    if (!Array.isArray(parsed.translations) || parsed.translations.length === 0) {
      throw new TranslationApiError(
        'The translation response was empty. Please try again.',
        502,
        'EMPTY_RESPONSE',
      )
    }

    return {
      translations: parsed.translations,
      model: typeof parsed.model === 'string' ? parsed.model : 'gemini',
    }
  } catch (err) {
    if (err instanceof TranslationApiError) {
      throw err
    }
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw new TranslationApiError(
        'The translation request took too long. Please check your connection and try again.',
        408,
        'TIMEOUT',
      )
    }
    throw new TranslationApiError(
      'Could not connect to the translation service. Please check your internet connection and try again.',
      0,
      'NETWORK_ERROR',
    )
  } finally {
    window.clearTimeout(timeoutId)
  }
}


export class ChatApiError extends Error {
  status: number
  code?: string

  constructor(message: string, status: number, code?: string) {
    super(message)
    this.name = 'ChatApiError'
    this.status = status
    this.code = code
  }
}

export async function sendAssistantChatMessage(
  payload: ChatRequestPayload,
): Promise<ChatResponsePayload> {
  const controller = new AbortController()
  const timeoutId = window.setTimeout(() => controller.abort(), 40000)

  try {
    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal: controller.signal,
    })

    let data: unknown = null
    try {
      data = await response.json()
    } catch {
      // Non-JSON response
    }

    if (!response.ok) {
      const errObj = (data ?? {}) as { error?: string; code?: string }
      throw new ChatApiError(
        errObj.error ||
          'Unable to get a reply right now. Please try again in a moment.',
        response.status,
        errObj.code,
      )
    }

    const parsed = data as Partial<ChatResponsePayload>
    if (typeof parsed.reply !== 'string' || !parsed.reply.trim()) {
      throw new ChatApiError(
        'The assistant returned an empty reply. Please try asking again.',
        502,
        'EMPTY_RESPONSE',
      )
    }

    return {
      reply: parsed.reply,
      language: parsed.language ?? payload.language,
      sources: Array.isArray(parsed.sources) ? parsed.sources : [],
      suggestedFollowUps: Array.isArray(parsed.suggestedFollowUps)
        ? parsed.suggestedFollowUps.filter(
            (q): q is string => typeof q === 'string' && q.trim().length > 0,
          )
        : [],
      answeredFromKnowledge: Boolean(parsed.answeredFromKnowledge),
      model: typeof parsed.model === 'string' ? parsed.model : 'gemini',
      provider: typeof parsed.provider === 'string' ? parsed.provider : 'gemini',
    }
  } catch (err) {
    if (err instanceof ChatApiError) {
      throw err
    }
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw new ChatApiError(
        'The assistant took too long to reply. Please try again.',
        408,
        'TIMEOUT',
      )
    }
    throw new ChatApiError(
      'Could not connect to the assistant service. Please check your connection and try again.',
      0,
      'NETWORK_ERROR',
    )
  } finally {
    window.clearTimeout(timeoutId)
  }
}
