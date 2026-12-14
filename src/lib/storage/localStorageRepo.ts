import { DEFAULT_SETTINGS } from '@/lib/constants'
import { VALID_ANNOUNCEMENT_STATUSES } from '@/lib/updates'
import type {
  Announcement,
  AnnouncementStatus,
  AppSettings,
  LanguageCode,
} from '@/types/announcement'
import type {
  AnnouncementRepository,
  SettingsRepository,
} from './repository'

const ANNOUNCEMENTS_STORAGE_KEY = 'bhashabridge.announcements.v1'
const SETTINGS_STORAGE_KEY = 'bhashabridge.settings.v1'

const VALID_LANGUAGES = new Set<LanguageCode>(['en', 'hi', 'bn'])

function isValidLanguage(value: unknown): value is LanguageCode {
  return typeof value === 'string' && VALID_LANGUAGES.has(value as LanguageCode)
}

export const localAnnouncementRepository: AnnouncementRepository = {
  list(): Announcement[] {
    try {
      const raw = window.localStorage.getItem(ANNOUNCEMENTS_STORAGE_KEY)
      if (!raw) return []
      const parsed: unknown = JSON.parse(raw)
      if (!Array.isArray(parsed)) return []

      return parsed
        .filter((item): item is Announcement => {
          if (!item || typeof item !== 'object') return false
          const record = item as Partial<Announcement>
          return (
            typeof record.id === 'string' &&
            typeof record.title === 'string' &&
            typeof record.message === 'string' &&
            typeof record.category === 'string' &&
            isValidLanguage(record.sourceLanguage) &&
            Array.isArray(record.translations) &&
            typeof record.createdAt === 'string'
          )
        })
        .map((record) => {
          const status: AnnouncementStatus =
            typeof record.status === 'string' &&
            VALID_ANNOUNCEMENT_STATUSES.has(record.status as AnnouncementStatus)
              ? (record.status as AnnouncementStatus)
              : 'draft'
          return {
            ...record,
            status,
            updatedAt: record.updatedAt || record.createdAt,
          }
        })
        .sort(
          (a, b) =>
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
        )
    } catch {
      return []
    }
  },

  saveAll(announcements: Announcement[]): boolean {
    try {
      window.localStorage.setItem(
        ANNOUNCEMENTS_STORAGE_KEY,
        JSON.stringify(announcements),
      )
      return true
    } catch {
      return false
    }
  },

  clear(): void {
    try {
      window.localStorage.removeItem(ANNOUNCEMENTS_STORAGE_KEY)
    } catch {
      // Ignore storage access errors
    }
  },
}

export const localSettingsRepository: SettingsRepository = {
  load(): AppSettings {
    try {
      const raw = window.localStorage.getItem(SETTINGS_STORAGE_KEY)
      if (!raw) return DEFAULT_SETTINGS
      const parsed = JSON.parse(raw) as Partial<AppSettings>

      const defaultSourceLanguage = isValidLanguage(parsed.defaultSourceLanguage)
        ? parsed.defaultSourceLanguage
        : DEFAULT_SETTINGS.defaultSourceLanguage

      const defaultTargetLanguages = Array.isArray(parsed.defaultTargetLanguages)
        ? parsed.defaultTargetLanguages.filter(isValidLanguage)
        : DEFAULT_SETTINGS.defaultTargetLanguages

      const protectedTerms = Array.isArray(parsed.protectedTerms)
        ? parsed.protectedTerms
            .filter((t): t is string => typeof t === 'string')
            .map((t) => t.trim())
            .filter((t) => t.length > 0 && t.length <= 80)
            .slice(0, 30)
        : DEFAULT_SETTINGS.protectedTerms

      return {
        organisationName:
          typeof parsed.organisationName === 'string'
            ? parsed.organisationName.slice(0, 120)
            : DEFAULT_SETTINGS.organisationName,
        defaultSourceLanguage,
        defaultTargetLanguages:
          defaultTargetLanguages.length > 0
            ? defaultTargetLanguages
            : DEFAULT_SETTINGS.defaultTargetLanguages,
        protectedTerms,
      }
    } catch {
      return DEFAULT_SETTINGS
    }
  },

  save(settings: AppSettings): boolean {
    try {
      window.localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings))
      return true
    } catch {
      return false
    }
  },
}
