import type {
  AssistantConfig,
  KnowledgeCategory,
  KnowledgeEntry,
  KnowledgeEntryStatus,
  KnowledgeFaq,
} from '@shared/assistantTypes'
import type { LanguageCode } from '@shared/types'
import {
  createHopeFoundationDemoEntries,
  HOPE_FOUNDATION_DEMO_CONFIG,
} from '@/lib/demo/hopeFoundation'

export { createHopeFoundationDemoEntries, HOPE_FOUNDATION_DEMO_CONFIG }

export const KNOWLEDGE_CATEGORIES: KnowledgeCategory[] = [
  'Education',
  'Healthcare',
  'Community Programmes',
  'Registration and Eligibility',
  'Events and Activities',
  'Emergency Information',
  'General Organisation Information',
]

export const DEFAULT_ASSISTANT_CONFIG: AssistantConfig = {
  name: 'Community Help Assistant',
  organisationName: '',
  welcomeMessage:
    'Hello! Ask me about our community programmes, schedules, eligibility, or how to reach our team. I can reply in English, Hindi, or Bengali.',
  supportedLanguages: ['en', 'hi', 'bn'],
  communicationInstructions:
    'Speak warmly and clearly using simple everyday words. Keep answers concise, respectful, and easy to read on a mobile phone.',
  enabled: true,
  updatedAt: '',
}

/**
 * Storage port for AI Assistant configuration and Knowledge Base entries.
 * MVP persists to browser localStorage (single-browser prototype).
 * A future production release can replace this adapter with a server-side
 * database repository and multi-organisation accounts without changing UI code.
 */
export interface AssistantRepository {
  loadConfig(): AssistantConfig
  saveConfig(config: AssistantConfig): boolean
  listEntries(): KnowledgeEntry[]
  saveEntries(entries: KnowledgeEntry[]): boolean
  clearEntries(): void
}

const ASSISTANT_CONFIG_KEY = 'bhashabridge.assistant.config.v1'
const KNOWLEDGE_ENTRIES_KEY = 'bhashabridge.assistant.knowledge.v1'

const VALID_LANGUAGES = new Set<LanguageCode>(['en', 'hi', 'bn'])
const VALID_CATEGORIES = new Set<KnowledgeCategory>(KNOWLEDGE_CATEGORIES)
const VALID_STATUSES = new Set<KnowledgeEntryStatus>(['draft', 'published'])

function isValidLang(v: unknown): v is LanguageCode {
  return typeof v === 'string' && VALID_LANGUAGES.has(v as LanguageCode)
}

function sanitizeFaq(raw: unknown): KnowledgeFaq | null {
  if (!raw || typeof raw !== 'object') return null
  const item = raw as Partial<KnowledgeFaq>
  if (typeof item.question !== 'string' || typeof item.answer !== 'string') {
    return null
  }
  const q = item.question.trim()
  const a = item.answer.trim()
  if (!q || !a) return null
  return {
    id:
      typeof item.id === 'string' && item.id
        ? item.id
        : `faq-${Math.random().toString(36).slice(2, 8)}`,
    question: q,
    answer: a,
  }
}

export const localAssistantRepository: AssistantRepository = {
  loadConfig(): AssistantConfig {
    try {
      const raw = window.localStorage.getItem(ASSISTANT_CONFIG_KEY)
      if (!raw) return DEFAULT_ASSISTANT_CONFIG
      const parsed = JSON.parse(raw) as Partial<AssistantConfig>

      const supportedLanguages = Array.isArray(parsed.supportedLanguages)
        ? parsed.supportedLanguages.filter(isValidLang)
        : DEFAULT_ASSISTANT_CONFIG.supportedLanguages

      return {
        name:
          typeof parsed.name === 'string' && parsed.name.trim()
            ? parsed.name.slice(0, 80)
            : DEFAULT_ASSISTANT_CONFIG.name,
        organisationName:
          typeof parsed.organisationName === 'string'
            ? parsed.organisationName.slice(0, 120)
            : DEFAULT_ASSISTANT_CONFIG.organisationName,
        welcomeMessage:
          typeof parsed.welcomeMessage === 'string' &&
          parsed.welcomeMessage.trim()
            ? parsed.welcomeMessage.slice(0, 500)
            : DEFAULT_ASSISTANT_CONFIG.welcomeMessage,
        supportedLanguages:
          supportedLanguages.length > 0
            ? supportedLanguages
            : DEFAULT_ASSISTANT_CONFIG.supportedLanguages,
        communicationInstructions:
          typeof parsed.communicationInstructions === 'string'
            ? parsed.communicationInstructions.slice(0, 800)
            : DEFAULT_ASSISTANT_CONFIG.communicationInstructions,
        enabled:
          typeof parsed.enabled === 'boolean'
            ? parsed.enabled
            : DEFAULT_ASSISTANT_CONFIG.enabled,
        updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : '',
      }
    } catch {
      return DEFAULT_ASSISTANT_CONFIG
    }
  },

  saveConfig(config: AssistantConfig): boolean {
    try {
      window.localStorage.setItem(ASSISTANT_CONFIG_KEY, JSON.stringify(config))
      return true
    } catch {
      return false
    }
  },

  listEntries(): KnowledgeEntry[] {
    try {
      const raw = window.localStorage.getItem(KNOWLEDGE_ENTRIES_KEY)
      if (!raw) return []
      const parsed: unknown = JSON.parse(raw)
      if (!Array.isArray(parsed)) return []

      return parsed
        .filter((item): item is KnowledgeEntry => {
          if (!item || typeof item !== 'object') return false
          const rec = item as Partial<KnowledgeEntry>
          return (
            typeof rec.id === 'string' &&
            typeof rec.title === 'string' &&
            typeof rec.description === 'string' &&
            typeof rec.category === 'string' &&
            VALID_CATEGORIES.has(rec.category as KnowledgeCategory) &&
            typeof rec.status === 'string' &&
            VALID_STATUSES.has(rec.status as KnowledgeEntryStatus)
          )
        })
        .map((rec) => ({
          ...rec,
          importantDates:
            typeof rec.importantDates === 'string' ? rec.importantDates : '',
          eligibility:
            typeof rec.eligibility === 'string' ? rec.eligibility : '',
          contactDetails:
            typeof rec.contactDetails === 'string' ? rec.contactDetails : '',
          locationAndHours:
            typeof rec.locationAndHours === 'string'
              ? rec.locationAndHours
              : '',
          instructions:
            typeof rec.instructions === 'string' ? rec.instructions : '',
          faqs: Array.isArray(rec.faqs)
            ? rec.faqs
                .map(sanitizeFaq)
                .filter((f): f is KnowledgeFaq => f !== null)
            : [],
          createdAt:
            typeof rec.createdAt === 'string'
              ? rec.createdAt
              : new Date().toISOString(),
          updatedAt:
            typeof rec.updatedAt === 'string'
              ? rec.updatedAt
              : new Date().toISOString(),
        }))
        .sort(
          (a, b) =>
            new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
        )
    } catch {
      return []
    }
  },

  saveEntries(entries: KnowledgeEntry[]): boolean {
    try {
      window.localStorage.setItem(
        KNOWLEDGE_ENTRIES_KEY,
        JSON.stringify(entries),
      )
      return true
    } catch {
      return false
    }
  },

  clearEntries(): void {
    try {
      window.localStorage.removeItem(KNOWLEDGE_ENTRIES_KEY)
    } catch {
      // Ignore storage access errors
    }
  },
}
