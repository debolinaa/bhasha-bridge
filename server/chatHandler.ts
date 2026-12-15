import type {
  ChatHistoryTurn,
  ChatResponsePayload,
  ChatSourceAttribution,
  KnowledgeCategory,
  KnowledgeEntry,
  PublishedCommunityUpdate,
} from '../shared/assistantTypes.ts'
import type { AnnouncementCategory, LanguageCode } from '../shared/types.ts'
import { LlmJsonParseError } from './lib/parseLlmJson.ts'
import {
  GeminiEmbeddingProvider,
  retrieveRelevantContext,
  type EmbeddingProvider,
} from './lib/ragRetriever.ts'
import {
  GeminiChatProvider,
  MockChatProvider,
  type ChatProvider,
} from './providers/chatProvider.ts'

export interface ServerChatResult {
  status: number
  body: ChatResponsePayload | { error: string; code: string }
}

const VALID_LANGUAGES = new Set<LanguageCode>(['en', 'hi', 'bn'])

const VALID_KNOWLEDGE_CATEGORIES = new Set<KnowledgeCategory>([
  'Education',
  'Healthcare',
  'Community Programmes',
  'Registration and Eligibility',
  'Events and Activities',
  'Emergency Information',
  'General Organisation Information',
])

const VALID_ANNOUNCEMENT_CATEGORIES = new Set<AnnouncementCategory>([
  'Education',
  'Healthcare',
  'Community Events',
  'Public Announcements',
  'Important Reminders',
  'Other',
])

function isValidLang(v: unknown): v is LanguageCode {
  return typeof v === 'string' && VALID_LANGUAGES.has(v as LanguageCode)
}

function emptyKnowledgeReply(lang: LanguageCode, orgName: string): string {
  const org = orgName.trim() || 'the organisation'
  if (lang === 'hi') {
    return `माफ़ कीजिए, अभी ${org} की कोई स्वीकृत (प्रकाशित) जानकारी या घोषणा उपलब्ध नहीं है। कृपया सीधे ${org} से संपर्क करें।`
  }
  if (lang === 'bn') {
    return `দুঃখিত, এই মুহূর্তে ${org}-এর কোনো অনুমোদিত (প্রকাশিত) তথ্য বা ঘোষণা উপলব্ধ নেই। অনুগ্রহ করে সরাসরি ${org}-এর সাথে যোগাযোগ করুন।`
  }
  return `I'm sorry, there is no published programme information or active announcement available for ${org} yet. Please contact ${org} directly for assistance.`
}

function isIsoDateInFuture(iso: string | undefined, nowMs: number): boolean {
  if (!iso) return false
  const parsed = Date.parse(iso)
  return Number.isFinite(parsed) && parsed > nowMs
}

function isIsoDateExpired(iso: string | undefined, nowMs: number): boolean {
  if (!iso) return false
  // Date-only strings like "2026-12-31" stay valid through the end of that day UTC
  const normalized = /^\d{4}-\d{2}-\d{2}$/.test(iso.trim())
    ? `${iso.trim()}T23:59:59Z`
    : iso
  const parsed = Date.parse(normalized)
  return Number.isFinite(parsed) && parsed < nowMs
}

export interface ValidatedChatRequest {
  message: string
  language: LanguageCode
  history: ChatHistoryTurn[]
  assistant: {
    name: string
    organisationName: string
    communicationInstructions: string
    supportedLanguages: LanguageCode[]
  }
  publishedEntries: KnowledgeEntry[]
  activeUpdates: PublishedCommunityUpdate[]
}

export function validateChatRequest(
  raw: unknown,
  nowMs = Date.now(),
): { ok: true; data: ValidatedChatRequest } | { ok: false; error: string } {
  if (!raw || typeof raw !== 'object') {
    return { ok: false, error: 'Request body must be a JSON object.' }
  }

  const input = raw as Record<string, unknown>
  const message = typeof input.message === 'string' ? input.message.trim() : ''

  if (message.length < 1 || message.length > 1500) {
    return {
      ok: false,
      error: 'Please enter a question between 1 and 1500 characters.',
    }
  }

  const language: LanguageCode = isValidLang(input.language)
    ? input.language
    : 'en'

  const rawHistory = Array.isArray(input.history) ? input.history : []
  const history: ChatHistoryTurn[] = rawHistory
    .filter((item): item is ChatHistoryTurn => {
      if (!item || typeof item !== 'object') return false
      const rec = item as Record<string, unknown>
      return (
        (rec.role === 'user' || rec.role === 'assistant') &&
        typeof rec.content === 'string' &&
        rec.content.trim().length > 0
      )
    })
    .slice(-16)
    .map((turn) => ({
      role: turn.role,
      content: turn.content.trim().slice(0, 2000),
    }))

  const rawAssistant =
    input.assistant && typeof input.assistant === 'object'
      ? (input.assistant as Record<string, unknown>)
      : {}

  const supportedLanguages = Array.isArray(rawAssistant.supportedLanguages)
    ? rawAssistant.supportedLanguages.filter(isValidLang)
    : (['en', 'hi', 'bn'] as LanguageCode[])

  const assistant = {
    name:
      typeof rawAssistant.name === 'string' && rawAssistant.name.trim()
        ? rawAssistant.name.trim().slice(0, 80)
        : 'Community Help Assistant',
    organisationName:
      typeof rawAssistant.organisationName === 'string'
        ? rawAssistant.organisationName.trim().slice(0, 120)
        : '',
    communicationInstructions:
      typeof rawAssistant.communicationInstructions === 'string'
        ? rawAssistant.communicationInstructions.trim().slice(0, 1200)
        : '',
    supportedLanguages:
      supportedLanguages.length > 0
        ? supportedLanguages
        : (['en', 'hi', 'bn'] as LanguageCode[]),
  }

  // SECURITY BOUNDARY 1: Strictly keep ONLY published permanent knowledge entries.
  // Generous limits ensure comprehensive 20+ FAQ programme entries are never silently truncated.
  const rawEntries = Array.isArray(input.knowledgeEntries)
    ? input.knowledgeEntries
    : []

  const publishedEntries: KnowledgeEntry[] = []
  for (const item of rawEntries.slice(0, 40)) {
    if (!item || typeof item !== 'object') continue
    const rec = item as Record<string, unknown>
    if (rec.status !== 'published') continue
    if (typeof rec.id !== 'string' || !rec.id.trim()) continue
    if (typeof rec.title !== 'string' || !rec.title.trim()) continue
    if (typeof rec.description !== 'string' || !rec.description.trim()) continue

    const category: KnowledgeCategory =
      typeof rec.category === 'string' &&
      VALID_KNOWLEDGE_CATEGORIES.has(rec.category as KnowledgeCategory)
        ? (rec.category as KnowledgeCategory)
        : 'General Organisation Information'

    const faqs = Array.isArray(rec.faqs)
      ? rec.faqs
          .filter((f): f is { id: string; question: string; answer: string } => {
            if (!f || typeof f !== 'object') return false
            const faqRec = f as Record<string, unknown>
            return (
              typeof faqRec.question === 'string' &&
              faqRec.question.trim().length > 0 &&
              typeof faqRec.answer === 'string' &&
              faqRec.answer.trim().length > 0
            )
          })
          .slice(0, 40)
          .map((f, idx) => ({
            id: typeof f.id === 'string' && f.id ? f.id : `faq-${idx}`,
            question: f.question.trim().slice(0, 400),
            answer: f.answer.trim().slice(0, 1500),
          }))
      : []

    publishedEntries.push({
      id: rec.id.trim().slice(0, 80),
      title: rec.title.trim().slice(0, 180),
      category,
      status: 'published',
      description: rec.description.trim().slice(0, 8000),
      importantDates:
        typeof rec.importantDates === 'string'
          ? rec.importantDates.trim().slice(0, 1200)
          : '',
      eligibility:
        typeof rec.eligibility === 'string'
          ? rec.eligibility.trim().slice(0, 1500)
          : '',
      contactDetails:
        typeof rec.contactDetails === 'string'
          ? rec.contactDetails.trim().slice(0, 1200)
          : '',
      locationAndHours:
        typeof rec.locationAndHours === 'string'
          ? rec.locationAndHours.trim().slice(0, 1500)
          : '',
      instructions:
        typeof rec.instructions === 'string'
          ? rec.instructions.trim().slice(0, 3000)
          : '',
      faqs,
      createdAt: typeof rec.createdAt === 'string' ? rec.createdAt : '',
      updatedAt: typeof rec.updatedAt === 'string' ? rec.updatedAt : '',
    })
  }

  // SECURITY BOUNDARY 2: Strictly keep ONLY active, published community updates.
  // Draft, scheduled, future-scheduled, withdrawn, archived, and expired updates are excluded.
  const rawUpdates = Array.isArray(input.communityUpdates)
    ? input.communityUpdates
    : []

  const activeUpdates: PublishedCommunityUpdate[] = []
  const seenUpdateIds = new Set<string>()

  for (const item of rawUpdates.slice(0, 30)) {
    if (!item || typeof item !== 'object') continue
    const rec = item as Record<string, unknown>
    if (rec.status !== 'published') continue
    if (typeof rec.id !== 'string' || !rec.id.trim()) continue
    if (seenUpdateIds.has(rec.id.trim())) continue
    if (typeof rec.title !== 'string' || !rec.title.trim()) continue
    if (typeof rec.message !== 'string' || !rec.message.trim()) continue

    const scheduledFor =
      typeof rec.scheduledFor === 'string' && rec.scheduledFor.trim()
        ? rec.scheduledFor.trim()
        : undefined
    const expiresAt =
      typeof rec.expiresAt === 'string' && rec.expiresAt.trim()
        ? rec.expiresAt.trim()
        : undefined

    if (isIsoDateInFuture(scheduledFor, nowMs)) continue
    if (isIsoDateExpired(expiresAt, nowMs)) continue

    const category: AnnouncementCategory =
      typeof rec.category === 'string' &&
      VALID_ANNOUNCEMENT_CATEGORIES.has(rec.category as AnnouncementCategory)
        ? (rec.category as AnnouncementCategory)
        : 'Public Announcements'

    const sourceLanguage: LanguageCode = isValidLang(rec.sourceLanguage)
      ? rec.sourceLanguage
      : 'en'

    const translations = Array.isArray(rec.translations)
      ? rec.translations
          .filter(
            (t): t is { language: LanguageCode; text: string } =>
              Boolean(t && typeof t === 'object') &&
              isValidLang((t as Record<string, unknown>).language) &&
              typeof (t as Record<string, unknown>).text === 'string' &&
              ((t as Record<string, unknown>).text as string).trim().length > 0,
          )
          .slice(0, 3)
          .map((t) => ({
            language: t.language,
            text: t.text.trim().slice(0, 4000),
          }))
      : []

    seenUpdateIds.add(rec.id.trim())
    activeUpdates.push({
      id: rec.id.trim().slice(0, 80),
      title: rec.title.trim().slice(0, 180),
      category,
      status: 'published',
      sourceLanguage,
      message: rec.message.trim().slice(0, 4000),
      translations,
      publishedAt:
        typeof rec.publishedAt === 'string' ? rec.publishedAt : undefined,
      scheduledFor,
      effectiveDate:
        typeof rec.effectiveDate === 'string' && rec.effectiveDate.trim()
          ? rec.effectiveDate.trim().slice(0, 60)
          : undefined,
      expiresAt,
      updatedAt: typeof rec.updatedAt === 'string' ? rec.updatedAt : '',
    })
  }

  return {
    ok: true,
    data: {
      message,
      language,
      history,
      assistant,
      publishedEntries,
      activeUpdates,
    },
  }
}

export interface ChatEnv {
  apiKey?: string
  model?: string
  useMock?: string
  useEmbeddings?: string
  providerOverride?: ChatProvider
  embeddingProviderOverride?: EmbeddingProvider
  nowMs?: number
}

export async function handleChatRequest(
  rawBody: unknown,
  env: ChatEnv,
): Promise<ServerChatResult> {
  const nowMs = env.nowMs ?? Date.now()
  const validation = validateChatRequest(rawBody, nowMs)
  if (!validation.ok) {
    return {
      status: 400,
      body: { error: validation.error, code: 'VALIDATION_ERROR' },
    }
  }

  const req = validation.data

  // Empty published knowledge & updates: respond cleanly without calling the LLM
  if (req.publishedEntries.length === 0 && req.activeUpdates.length === 0) {
    return {
      status: 200,
      body: {
        reply: emptyKnowledgeReply(
          req.language,
          req.assistant.organisationName,
        ),
        language: req.language,
        sources: [],
        suggestedFollowUps: [],
        answeredFromKnowledge: false,
        model: 'knowledge-guard',
        provider: 'grounded-guard',
      },
    }
  }

  let provider: ChatProvider
  if (env.providerOverride) {
    provider = env.providerOverride
  } else if (env.useMock === '1' || env.useMock === 'true') {
    provider = new MockChatProvider()
  } else {
    const apiKey = env.apiKey?.trim()
    if (!apiKey || apiKey === 'your_gemini_api_key_here') {
      return {
        status: 503,
        body: {
          error:
            'Assistant chat service is not configured yet. Please set GEMINI_API_KEY on the server.',
          code: 'MISSING_API_KEY',
        },
      }
    }
    provider = new GeminiChatProvider(
      apiKey,
      env.model?.trim() || 'gemini-3.1-flash-lite',
    )
  }

  // RAG STAGE 1: Separate Retrieval from Answer Generation
  // Retrieve focused, ranked knowledge chunks + active published announcements
  // using conversation-aware query resolution and multilingual concept + BM25 scoring
  // (with optional dense Gemini embedding reranking when enabled).
  const embeddingProvider: EmbeddingProvider | undefined =
    env.embeddingProviderOverride ??
    ((env.useEmbeddings === '1' || env.useEmbeddings === 'true') &&
    env.apiKey?.trim() &&
    env.apiKey.trim() !== 'your_gemini_api_key_here'
      ? new GeminiEmbeddingProvider(env.apiKey.trim())
      : undefined)

  const ragContext = await retrieveRelevantContext({
    userMessage: req.message,
    selectedLanguage: req.language,
    history: req.history,
    publishedEntries: req.publishedEntries,
    activeUpdates: req.activeUpdates,
    embeddingProvider,
  })

  try {
    // RAG STAGE 2: Grounded Conversational Generation via Gemini
    const result = await provider.reply({
      assistantName: req.assistant.name,
      organisationName: req.assistant.organisationName,
      communicationInstructions: req.assistant.communicationInstructions,
      supportedLanguages: req.assistant.supportedLanguages,
      selectedLanguage: ragContext.detectedUserLanguage ?? req.language,
      publishedEntries: req.publishedEntries,
      activeUpdates: req.activeUpdates,
      currentDateIso: new Date(nowMs).toISOString().slice(0, 10),
      history: req.history,
      userMessage: req.message,
      ragContext,
    })

    // Resolve source attribution strictly against verified published entries & active updates
    const entryMap = new Map(req.publishedEntries.map((e) => [e.id, e]))
    const updateMap = new Map(req.activeUpdates.map((u) => [u.id, u]))
    const sources: ChatSourceAttribution[] = []
    const seenIds = new Set<string>()

    for (const id of result.sourceIds) {
      if (seenIds.has(id)) continue
      const kbMatch = entryMap.get(id)
      if (kbMatch) {
        seenIds.add(id)
        sources.push({
          id: kbMatch.id,
          title: kbMatch.title,
          category: kbMatch.category,
          sourceType: 'knowledge',
        })
        continue
      }
      const updateMatch = updateMap.get(id)
      if (updateMatch) {
        seenIds.add(id)
        sources.push({
          id: updateMatch.id,
          title: updateMatch.title,
          category: updateMatch.category,
          sourceType: 'announcement',
        })
      }
    }

    return {
      status: 200,
      body: {
        reply: result.reply,
        language: result.responseLanguage,
        sources,
        suggestedFollowUps: result.suggestedFollowUps,
        answeredFromKnowledge: result.answeredFromKnowledge,
        model: result.model,
        provider: result.providerName,
        retrievalMeta: {
          retrievedChunks:
            ragContext.retrievedKnowledgeChunks.length +
            ragContext.retrievedAnnouncementChunks.length,
          totalIndexedChunks: ragContext.totalIndexedChunks,
          strategy: ragContext.retrievalStrategy,
        },
      },
    }
  } catch (err) {
    if (err instanceof LlmJsonParseError) {
      return {
        status: 502,
        body: {
          error:
            'Received an unexpected response format from the assistant service. Please ask your question again.',
          code: err.truncated ? 'TRUNCATED_AI_RESPONSE' : 'INVALID_AI_JSON',
        },
      }
    }

    const message = err instanceof Error ? err.message : ''
    const lower = message.toLowerCase()

    if (
      lower.includes('api key') ||
      lower.includes('401') ||
      lower.includes('403')
    ) {
      return {
        status: 503,
        body: {
          error:
            'The server Gemini API key appears invalid or lacks permission. Please verify GEMINI_API_KEY.',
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
            'The assistant is temporarily busy. Please wait a moment and try again.',
          code: 'RATE_LIMITED',
        },
      }
    }

    return {
      status: 502,
      body: {
        error:
          'Unable to reach the assistant service right now. Please try again in a moment.',
        code: 'UPSTREAM_ERROR',
      },
    }
  }
}
