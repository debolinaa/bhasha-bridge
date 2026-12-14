import { describe, expect, it } from 'vitest'
import {
  getActiveCommunityUpdates,
  getLocalizedUpdateContent,
} from '../src/lib/updates'
import type { Announcement } from '../src/types/announcement'

function makeAnnouncement(overrides: Partial<Announcement>): Announcement {
  return {
    id: 'a-1',
    title: 'Free Community Health Camp',
    message: 'Hope Foundation is organising a free community health camp this Sunday.',
    category: 'Healthcare',
    sourceLanguage: 'en',
    targetLanguages: ['en', 'hi', 'bn'],
    translations: [
      {
        language: 'en',
        originalAiText: 'Free Community Health Camp\n\nCamp this Sunday at Ward 12.',
        editedText: 'Free Community Health Camp\n\nCamp this Sunday at Ward 12.',
        isEdited: false,
      },
      {
        language: 'hi',
        originalAiText: 'मुफ़्त स्वास्थ्य शिविर\n\nइस रविवार वार्ड 12 में शिविर।',
        editedText: 'मुफ़्त स्वास्थ्य शिविर\n\nइस रविवार वार्ड 12 में शिविर।',
        isEdited: false,
      },
      {
        language: 'bn',
        originalAiText: 'বিনামূল্যে স্বাস্থ্য শিবির\n\nএই রবিবার ওয়ার্ড ১২-এ শিবির।',
        editedText: 'বিনামূল্যে স্বাস্থ্য শিবির\n\nএই রবিবার ওয়ার্ড ১২-এ শিবির।',
        isEdited: false,
      },
    ],
    status: 'published',
    publishedAt: '2026-12-14T10:00:00Z',
    createdAt: '2026-12-14T09:00:00Z',
    updatedAt: '2026-12-14T10:00:00Z',
    ...overrides,
  }
}

describe('Community Broadcast Feed Lifecycle & Localization', () => {
  const nowMs = Date.parse('2026-12-14T12:00:00Z')

  it('orders active published announcements chronologically and excludes draft, scheduled, withdrawn, archived, and expired items', () => {
    const items: Announcement[] = [
      makeAnnouncement({
        id: 'pub-newer',
        title: 'Newer Health Camp',
        publishedAt: '2026-12-14T11:30:00Z',
      }),
      makeAnnouncement({
        id: 'pub-older',
        title: 'Older Education Camp',
        publishedAt: '2026-12-14T08:00:00Z',
      }),
      makeAnnouncement({ id: 'draft-1', status: 'draft' }),
      makeAnnouncement({
        id: 'sched-1',
        status: 'scheduled',
        scheduledFor: '2027-02-01T09:00:00Z',
      }),
      makeAnnouncement({ id: 'withdrawn-1', status: 'withdrawn' }),
      makeAnnouncement({ id: 'archived-1', status: 'archived' }),
      makeAnnouncement({
        id: 'expired-1',
        status: 'published',
        expiresAt: '2025-12-01',
      }),
    ]

    const active = getActiveCommunityUpdates(items, nowMs)
    expect(active.map((u) => u.id)).toEqual(['pub-older', 'pub-newer'])
  })

  it('returns localized broadcast title and body in English, Hindi, and Bengali', () => {
    const active = getActiveCommunityUpdates([makeAnnouncement({})], nowMs)
    const update = active[0]

    expect(getLocalizedUpdateContent(update, 'en').title).toBe(
      'Free Community Health Camp',
    )
    expect(getLocalizedUpdateContent(update, 'hi').title).toBe(
      'मुफ़्त स्वास्थ्य शिविर',
    )
    expect(getLocalizedUpdateContent(update, 'bn').title).toBe(
      'বিনামূল্যে স্বাস্থ্য শিবির',
    )
  })
})
