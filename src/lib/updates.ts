import type { PublishedCommunityUpdate } from '@shared/assistantTypes'
import type { AnnouncementStatus, LanguageCode } from '@shared/types'
import type { Announcement } from '@/types/announcement'

export const VALID_ANNOUNCEMENT_STATUSES = new Set<AnnouncementStatus>([
  'draft',
  'scheduled',
  'published',
  'withdrawn',
  'archived',
])

export function isUpdateExpired(
  expiresAt: string | undefined,
  nowMs = Date.now(),
): boolean {
  if (!expiresAt) return false
  const normalized = /^\d{4}-\d{2}-\d{2}$/.test(expiresAt.trim())
    ? `${expiresAt.trim()}T23:59:59Z`
    : expiresAt
  const parsed = Date.parse(normalized)
  return Number.isFinite(parsed) && parsed < nowMs
}

export function isUpdateScheduledInFuture(
  scheduledFor: string | undefined,
  nowMs = Date.now(),
): boolean {
  if (!scheduledFor) return false
  const parsed = Date.parse(scheduledFor)
  return Number.isFinite(parsed) && parsed > nowMs
}

/**
 * Determines whether an announcement is active and approved for the public
 * Community Assistant. Draft, scheduled, withdrawn, archived, future-scheduled,
 * and expired announcements are strictly excluded.
 */
export function isAnnouncementActiveForChatbot(
  announcement: Announcement,
  nowMs = Date.now(),
): boolean {
  if (announcement.status !== 'published') return false
  if (isUpdateScheduledInFuture(announcement.scheduledFor, nowMs)) return false
  if (isUpdateExpired(announcement.expiresAt, nowMs)) return false
  return true
}

export function toPublishedCommunityUpdate(
  announcement: Announcement,
): PublishedCommunityUpdate {
  return {
    id: announcement.id,
    title: announcement.title,
    category: announcement.category,
    status: announcement.status,
    sourceLanguage: announcement.sourceLanguage,
    message: announcement.message,
    translations: announcement.translations.map((tr) => ({
      language: tr.language,
      text: tr.editedText,
    })),
    publishedAt: announcement.publishedAt,
    scheduledFor: announcement.scheduledFor,
    effectiveDate: announcement.effectiveDate,
    expiresAt: announcement.expiresAt,
    updatedAt: announcement.updatedAt,
  }
}

export function getActiveCommunityUpdates(
  announcements: Announcement[],
  nowMs = Date.now(),
): PublishedCommunityUpdate[] {
  return announcements
    .filter((item) => isAnnouncementActiveForChatbot(item, nowMs))
    .map(toPublishedCommunityUpdate)
    // Chronological order (oldest -> newest) so broadcasts read naturally in a chat feed,
    // with the newest official announcement appearing most prominently at the bottom.
    .sort((a, b) => {
      const aTime = Date.parse(a.publishedAt || a.updatedAt || '') || 0
      const bTime = Date.parse(b.publishedAt || b.updatedAt || '') || 0
      return aTime - bTime
    })
}

export function getLocalizedUpdateContent(
  update: PublishedCommunityUpdate,
  language: LanguageCode,
): { title: string; body: string; matchedLanguage: LanguageCode } {
  const exact = update.translations.find(
    (t) => t.language === language && t.text.trim().length > 0,
  )
  if (exact) {
    const parts = exact.text.trim().split(/\n\n+/)
    if (parts.length >= 2) {
      return {
        title: parts[0].trim(),
        body: parts.slice(1).join('\n\n').trim(),
        matchedLanguage: language,
      }
    }
    return {
      title: update.title,
      body: exact.text.trim(),
      matchedLanguage: language,
    }
  }

  return {
    title: update.title,
    body: update.message,
    matchedLanguage: update.sourceLanguage,
  }
}

export function getAnnouncementStatusMeta(status: AnnouncementStatus): {
  label: string
  variant: 'success' | 'warning' | 'teal' | 'secondary' | 'outline'
} {
  switch (status) {
    case 'published':
      return { label: 'Published · Live in Assistant', variant: 'success' }
    case 'scheduled':
      return { label: 'Scheduled · Hidden until published', variant: 'teal' }
    case 'withdrawn':
      return { label: 'Withdrawn', variant: 'secondary' }
    case 'archived':
      return { label: 'Archived', variant: 'outline' }
    case 'draft':
    default:
      return { label: 'Draft · Hidden from Assistant', variant: 'warning' }
  }
}

export interface AnnouncementStatusUpdateOptions {
  scheduledFor?: string
  effectiveDate?: string
  expiresAt?: string
}

/**
 * Pure, idempotent status transition helper.
 * Updates the targeted announcement in place by ID (never appends a duplicate).
 * Preserves the original `publishedAt` timestamp if an already-published
 * announcement is shared/published again.
 */
export function applyAnnouncementStatusUpdate(
  announcements: Announcement[],
  announcementId: string,
  status: AnnouncementStatus,
  options?: AnnouncementStatusUpdateOptions,
  nowIso = new Date().toISOString(),
): { updated: Announcement[]; found: boolean } {
  let found = false
  const updated = announcements.map((announcement) => {
    if (announcement.id !== announcementId) return announcement
    found = true
    return {
      ...announcement,
      status,
      publishedAt:
        status === 'published'
          ? announcement.publishedAt || nowIso
          : announcement.publishedAt,
      scheduledFor:
        status === 'scheduled'
          ? (options?.scheduledFor ?? announcement.scheduledFor)
          : status === 'published'
            ? undefined
            : announcement.scheduledFor,
      effectiveDate:
        options && 'effectiveDate' in options
          ? options.effectiveDate
          : announcement.effectiveDate,
      expiresAt:
        options && 'expiresAt' in options
          ? options.expiresAt
          : announcement.expiresAt,
      updatedAt: nowIso,
    }
  })

  return { updated, found }
}
