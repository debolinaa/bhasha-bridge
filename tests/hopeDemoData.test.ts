import { describe, expect, it } from 'vitest'
import {
  createHopeFoundationDemoAnnouncements,
  createHopeFoundationDemoEntries,
  DEMO_CONVERSATION_SCENARIOS,
  HOPE_FOUNDATION_ANNOUNCEMENT_SAMPLES,
  isDemoEntryId,
} from '../src/lib/demo/hopeFoundation'
import { isAnnouncementActiveForChatbot } from '../src/lib/updates'

describe('Hope Foundation (Kolkata) Comprehensive Demo Dataset', () => {
  it('provides 5 published programmes (each major programme with >=20 distinct FAQs) and 1 draft', () => {
    const entries = createHopeFoundationDemoEntries()
    const published = entries.filter((e) => e.status === 'published')
    const drafts = entries.filter((e) => e.status === 'draft')
    const uniqueIds = new Set(entries.map((e) => e.id))

    expect(published).toHaveLength(5)
    expect(drafts).toHaveLength(1)
    expect(uniqueIds.size).toBe(entries.length)
    expect(entries.every((e) => isDemoEntryId(e.id))).toBe(true)

    const majorProgrammeIds = [
      'hope-demo-education',
      'hope-demo-healthcare',
      'hope-demo-womens-skills',
      'hope-demo-emergency',
    ]

    for (const id of majorProgrammeIds) {
      const entry = published.find((e) => e.id === id)
      expect(entry).toBeDefined()
      expect(entry!.faqs.length).toBeGreaterThanOrEqual(20)
      const uniqueQuestions = new Set(entry!.faqs.map((f) => f.question))
      expect(uniqueQuestions.size).toBe(entry!.faqs.length)
    }
  })

  it('includes demo announcements across published, draft, scheduled, and withdrawn states', () => {
    const updates = createHopeFoundationDemoAnnouncements()
    const nowMs = Date.parse('2026-12-14T12:00:00Z')
    const active = updates.filter((u) =>
      isAnnouncementActiveForChatbot(u, nowMs),
    )

    expect(updates.length).toBeGreaterThanOrEqual(5)
    expect(active).toHaveLength(2)
    expect(updates.some((u) => u.status === 'draft')).toBe(true)
    expect(updates.some((u) => u.status === 'scheduled')).toBe(true)
    expect(updates.some((u) => u.status === 'withdrawn')).toBe(true)
  })

  it('defines 4 conversation scenarios with EN, HI, and BN prompts plus safe boundary tests', () => {
    expect(DEMO_CONVERSATION_SCENARIOS.length).toBeGreaterThanOrEqual(4)
    for (const scenario of DEMO_CONVERSATION_SCENARIOS) {
      expect(scenario.prompts.en.length).toBeGreaterThanOrEqual(4)
      expect(scenario.prompts.hi.length).toBeGreaterThanOrEqual(4)
      expect(scenario.prompts.bn.length).toBeGreaterThanOrEqual(4)
      expect(scenario.safeBoundaryPrompt.en.length).toBeGreaterThan(5)
    }
  })

  it('keeps announcement samples consistent with Hope Foundation Kolkata contact & venue details', () => {
    const eduSample = HOPE_FOUNDATION_ANNOUNCEMENT_SAMPLES[0]
    expect(eduSample.message).toContain('Hope Foundation')
    expect(eduSample.message).toContain('Ward 12')
    expect(eduSample.message).toContain('Kolkata')
    expect(eduSample.message).toContain('98765-43210')
    expect(eduSample.message).toContain('16 January 2027')
  })
})
