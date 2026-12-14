import type {
  AnnouncementCategory,
  AnnouncementStatus,
  FactualCheckSummary,
  FactualFinding,
  LanguageCode,
  TranslateApiItem,
  TranslateRequestPayload,
  TranslateResponsePayload,
} from '@shared/types'

export type {
  AnnouncementCategory,
  AnnouncementStatus,
  FactualCheckSummary,
  FactualFinding,
  LanguageCode,
  TranslateApiItem,
  TranslateRequestPayload,
  TranslateResponsePayload,
}

export interface TranslationItem {
  language: LanguageCode
  /** The initial translation & simplification returned by the AI provider */
  originalAiText: string
  /** Current text reviewed/edited by the staff member */
  editedText: string
  /** Whether the staff member has modified the AI draft */
  isEdited: boolean
}

export interface Announcement {
  id: string
  title: string
  message: string
  category: AnnouncementCategory
  sourceLanguage: LanguageCode
  targetLanguages: LanguageCode[]
  translations: TranslationItem[]
  /** Publication lifecycle status for Community Updates & Chatbot visibility */
  status: AnnouncementStatus
  publishedAt?: string
  scheduledFor?: string
  effectiveDate?: string
  expiresAt?: string
  createdAt: string
  updatedAt: string
}

export interface AppSettings {
  organisationName: string
  defaultSourceLanguage: LanguageCode
  defaultTargetLanguages: LanguageCode[]
  /** Optional organisation names, scheme names, or helplines checked verbatim */
  protectedTerms: string[]
}

export type AppPage =
  | 'dashboard'
  | 'compose'
  | 'results'
  | 'updates'
  | 'history'
  | 'assistant'
  | 'knowledge'
  | 'chat-preview'
  | 'settings'
