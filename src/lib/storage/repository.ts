import type { Announcement, AppSettings } from '@/types/announcement'

/**
 * Storage ports (inspired by Localization OS's named infrastructure ports).
 * MVP uses BrowserLocalStorageRepository; a future production release can swap
 * in a Postgres/Supabase API adapter without modifying any UI components.
 */
export interface AnnouncementRepository {
  list(): Announcement[]
  saveAll(announcements: Announcement[]): boolean
  clear(): void
}

export interface SettingsRepository {
  load(): AppSettings
  save(settings: AppSettings): boolean
}
