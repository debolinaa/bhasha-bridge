export type LanguageCode = 'en' | 'hi' | 'bn'

export type AnnouncementCategory =
  | 'Education'
  | 'Healthcare'
  | 'Community Events'
  | 'Public Announcements'
  | 'Important Reminders'
  | 'Other'

export type AnnouncementStatus =
  | 'draft'
  | 'scheduled'
  | 'published'
  | 'withdrawn'
  | 'archived'

export type FactualCheckId =
  | 'empty'
  | 'untranslated'
  | 'phone'
  | 'time'
  | 'number'
  | 'url'
  | 'protected_term'

export type FactualCheckSeverity = 'error' | 'warning'
export type FactualCheckPrecision = 'exact' | 'advisory'

export interface FactualFinding {
  checkId: FactualCheckId
  severity: FactualCheckSeverity
  precision: FactualCheckPrecision
  message: string
  expected?: string
}

export interface FactualCheckSummary {
  checkedCount: number
  findings: FactualFinding[]
}

export interface TranslateRequestPayload {
  title: string
  message: string
  category: AnnouncementCategory
  sourceLanguage: LanguageCode
  targetLanguages: LanguageCode[]
  protectedTerms?: string[]
}

export interface TranslateApiItem {
  language: LanguageCode
  translatedTitle: string
  translatedMessage: string
  factualChecks?: FactualCheckSummary
}

export interface TranslateResponsePayload {
  translations: TranslateApiItem[]
  model: string
  provider?: string
}
