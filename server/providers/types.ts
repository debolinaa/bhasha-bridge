import type {
  AnnouncementCategory,
  LanguageCode,
} from '../../shared/types.ts'

export interface ValidatedTranslateInput {
  title: string
  message: string
  category: AnnouncementCategory
  sourceLanguage: LanguageCode
  targetLanguages: LanguageCode[]
  protectedTerms: string[]
}

export interface ProviderTranslationDraft {
  language: LanguageCode
  translatedTitle: string
  translatedMessage: string
}

export interface ProviderResult {
  translations: ProviderTranslationDraft[]
  model: string
  providerName: string
}

export interface TranslationProvider {
  readonly name: string
  translate(input: ValidatedTranslateInput): Promise<ProviderResult>
}
