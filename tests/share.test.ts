import { describe, expect, it } from 'vitest'
import {
  applyAnnouncementStatusUpdate,
  getActiveCommunityUpdates,
  getLocalizedUpdateContent,
  isAnnouncementActiveForChatbot,
} from '../src/lib/updates'
import type { Announcement } from '../src/types/announcement'

function makeDraftAnnouncement(overrides: Partial<Announcement> = {}): Announcement {
  return {
    id: 'ann-health-camp-1',
    title: 'Free Community Health Camp',
    message:
      'Hope Foundation is organising a free community health camp this Sunday at 10 AM at our Kolkata community centre.',
    category: 'Healthcare',
    sourceLanguage: 'en',
    targetLanguages: ['en', 'hi', 'bn'],
    translations: [
      {
        language: 'en',
        originalAiText:
          'Free Community Health Camp\n\nHope Foundation is organising a free community health camp this Sunday at 10 AM at our Kolkata community centre.',
        editedText:
          'Free Community Health Camp\n\nHope Foundation is organising a free community health camp this Sunday at 10 AM at our Kolkata community centre.',
        isEdited: false,
      },
      {
        language: 'bn',
        originalAiText:
          'বিনামূল্যে স্বাস্থ্য শিবির\n\nহোপ ফাউন্ডেশন এই রবিবার সকাল ১০টায় কমিউনিটি সেন্টারে বিনামূল্যে স্বাস্থ্য শিবিরের আয়োজন করছে।',
        editedText:
          'বিনামূল্যে স্বাস্থ্য শিবির\n\nহোপ ফাউন্ডেশন এই রবিবার সকাল ১০টায় কমিউনিটি সেন্টারে বিনামূল্যে স্বাস্থ্য শিবিরের আয়োজন করছে।',
        isEdited: false,
      },
    ],
    status: 'draft',
    createdAt: '2026-05-01T08:00:00.000Z',
    updatedAt: '2026-05-01T08:00:00.000Z',
    ...overrides,
  }
}

describe('Share to Chatbot announcement publishing', () => {
  it('publishes a draft announcement into the active chatbot feed without creating duplicates', () => {
    const initial = [makeDraftAnnouncement()]
    expect(getActiveCommunityUpdates(initial)).toHaveLength(0)

    const firstShare = applyAnnouncementStatusUpdate(
      initial,
      'ann-health-camp-1',
      'published',
      undefined,
      '2026-05-01T09:00:00.000Z',
    )
    expect(firstShare.found).toBe(true)
    expect(firstShare.updated).toHaveLength(1)
    expect(firstShare.updated[0].status).toBe('published')
    expect(firstShare.updated[0].publishedAt).toBe('2026-05-01T09:00:00.000Z')
    expect(isAnnouncementActiveForChatbot(firstShare.updated[0])).toBe(true)
    expect(getActiveCommunityUpdates(firstShare.updated)).toHaveLength(1)

    // Clicking Share to Chatbot a second time must be idempotent and never duplicate
    const secondShare = applyAnnouncementStatusUpdate(
      firstShare.updated,
      'ann-health-camp-1',
      'published',
      undefined,
      '2026-05-01T09:05:00.000Z',
    )
    expect(secondShare.found).toBe(true)
    expect(secondShare.updated).toHaveLength(1)
    expect(secondShare.updated[0].publishedAt).toBe('2026-05-01T09:00:00.000Z')
    expect(getActiveCommunityUpdates(secondShare.updated)).toHaveLength(1)
  })

  it('returns found=false when announcement id does not exist', () => {
    const res = applyAnnouncementStatusUpdate(
      [makeDraftAnnouncement()],
      'missing-id',
      'published',
    )
    expect(res.found).toBe(false)
    expect(res.updated).toHaveLength(1)
    expect(res.updated[0].status).toBe('draft')
  })

  it('removes announcement from active chatbot feed when withdrawn or archived and returns localized Bengali content when published', () => {
    const published = applyAnnouncementStatusUpdate(
      [makeDraftAnnouncement()],
      'ann-health-camp-1',
      'published',
      undefined,
      '2026-05-01T09:00:00.000Z',
    ).updated

    const active = getActiveCommunityUpdates(published)
    expect(active).toHaveLength(1)

    const localizedBn = getLocalizedUpdateContent(active[0], 'bn')
    expect(localizedBn.matchedLanguage).toBe('bn')
    expect(localizedBn.title).toBe('বিনামূল্যে স্বাস্থ্য শিবির')

    const withdrawn = applyAnnouncementStatusUpdate(
      published,
      'ann-health-camp-1',
      'withdrawn',
    ).updated
    expect(getActiveCommunityUpdates(withdrawn)).toHaveLength(0)

    const archived = applyAnnouncementStatusUpdate(
      published,
      'ann-health-camp-1',
      'archived',
    ).updated
    expect(getActiveCommunityUpdates(archived)).toHaveLength(0)
  })
})
