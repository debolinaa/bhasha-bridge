import { HOPE_FOUNDATION_ANNOUNCEMENT_SAMPLES } from '@/lib/demo/hopeFoundation'
import type {
  AnnouncementCategory,
  AppSettings,
  LanguageCode,
} from '@/types/announcement'

export interface LanguageMeta {
  code: LanguageCode
  name: string
  nativeName: string
  scriptClass: string
  speechLang: string
  description: string
}

export const SUPPORTED_LANGUAGES: LanguageMeta[] = [
  {
    code: 'en',
    name: 'English',
    nativeName: 'English',
    scriptClass: 'script-en',
    speechLang: 'en-IN',
    description: 'Clear, plain everyday English',
  },
  {
    code: 'hi',
    name: 'Hindi',
    nativeName: 'हिन्दी',
    scriptClass: 'script-hi',
    speechLang: 'hi-IN',
    description: 'Natural, conversational Hindi (Devanagari)',
  },
  {
    code: 'bn',
    name: 'Bengali',
    nativeName: 'বাংলা',
    scriptClass: 'script-bn',
    speechLang: 'bn-IN',
    description: 'Clear, everyday Bengali (Bangla)',
  },
]

export const LANGUAGE_MAP: Record<LanguageCode, LanguageMeta> = {
  en: SUPPORTED_LANGUAGES[0],
  hi: SUPPORTED_LANGUAGES[1],
  bn: SUPPORTED_LANGUAGES[2],
}

export const ANNOUNCEMENT_CATEGORIES: AnnouncementCategory[] = [
  'Education',
  'Healthcare',
  'Community Events',
  'Public Announcements',
  'Important Reminders',
  'Other',
]

export const DEFAULT_SETTINGS: AppSettings = {
  organisationName: '',
  defaultSourceLanguage: 'en',
  defaultTargetLanguages: ['hi', 'bn'],
  protectedTerms: [],
}

export interface SampleAnnouncement {
  label: string
  title: string
  category: AnnouncementCategory
  sourceLanguage: LanguageCode
  targetLanguages: LanguageCode[]
  message: string
}

export const SAMPLE_ANNOUNCEMENTS: SampleAnnouncement[] =
  HOPE_FOUNDATION_ANNOUNCEMENT_SAMPLES
