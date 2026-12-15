import type {
  AnnouncementCategory,
  AnnouncementStatus,
  LanguageCode,
} from './types.ts'

export type KnowledgeCategory =
  | 'Education'
  | 'Healthcare'
  | 'Community Programmes'
  | 'Registration and Eligibility'
  | 'Events and Activities'
  | 'Emergency Information'
  | 'General Organisation Information'

export type KnowledgeEntryStatus = 'draft' | 'published'

export interface KnowledgeFaq {
  id: string
  question: string
  answer: string
}

export interface KnowledgeEntry {
  id: string
  title: string
  category: KnowledgeCategory
  status: KnowledgeEntryStatus
  description: string
  importantDates: string
  eligibility: string
  contactDetails: string
  locationAndHours: string
  faqs: KnowledgeFaq[]
  instructions: string
  createdAt: string
  updatedAt: string
}

export interface PublishedCommunityUpdate {
  id: string
  title: string
  category: AnnouncementCategory
  status: AnnouncementStatus
  sourceLanguage: LanguageCode
  message: string
  translations: Array<{
    language: LanguageCode
    text: string
  }>
  publishedAt?: string
  scheduledFor?: string
  effectiveDate?: string
  expiresAt?: string
  updatedAt: string
}

export interface AssistantConfig {
  name: string
  organisationName: string
  welcomeMessage: string
  supportedLanguages: LanguageCode[]
  communicationInstructions: string
  enabled: boolean
  updatedAt: string
}

export interface ChatSourceAttribution {
  id: string
  title: string
  category: string
  sourceType: 'knowledge' | 'announcement'
}

export interface ChatHistoryTurn {
  role: 'user' | 'assistant'
  content: string
}

export interface ChatUiMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
  language: LanguageCode
  sources?: ChatSourceAttribution[]
  suggestedFollowUps?: string[]
  answeredFromKnowledge?: boolean
  createdAt: string
}

export interface ChatRequestPayload {
  message: string
  language: LanguageCode
  history: ChatHistoryTurn[]
  assistant: {
    name: string
    organisationName: string
    communicationInstructions: string
    supportedLanguages: LanguageCode[]
  }
  knowledgeEntries: KnowledgeEntry[]
  communityUpdates?: PublishedCommunityUpdate[]
}

export interface ChatResponsePayload {
  reply: string
  language: LanguageCode
  sources: ChatSourceAttribution[]
  suggestedFollowUps: string[]
  answeredFromKnowledge: boolean
  model: string
  provider: string
  retrievalMeta?: {
    retrievedChunks: number
    totalIndexedChunks: number
    strategy: string
  }
}
