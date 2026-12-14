import { DEFAULT_SETTINGS } from '@/lib/constants'
import {
  createHopeFoundationDemoAnnouncements,
  createHopeFoundationDemoEntries,
  HOPE_FOUNDATION_DEMO_CONFIG,
  HOPE_FOUNDATION_PROTECTED_TERMS,
} from '@/lib/demo/hopeFoundation'
import { localAssistantRepository } from '@/lib/storage/assistantRepository'
import {
  localAnnouncementRepository,
  localSettingsRepository,
} from '@/lib/storage/localStorageRepo'

const WORKSPACE_INITIALIZED_KEY = 'bhashabridge.workspace.initialized.v1'

/**
 * Ensures a brand-new browser session starts with the complete fictional
 * Hope Foundation (Kolkata) demonstration workspace instead of an empty
 * "0 programmes · 0 updates" screen when visiting `/` or `/chat` directly.
 *
 * Runs strictly once per browser (gated by WORKSPACE_INITIALIZED_KEY) and
 * never overwrites existing user-created entries or intentional deletions.
 */
export function ensureInitialDemoWorkspace(): void {
  if (typeof window === 'undefined') return

  try {
    const alreadyInitialized = window.localStorage.getItem(
      WORKSPACE_INITIALIZED_KEY,
    )
    const existingEntries = localAssistantRepository.listEntries()
    const existingAnnouncements = localAnnouncementRepository.list()

    if (
      alreadyInitialized ||
      existingEntries.length > 0 ||
      existingAnnouncements.length > 0
    ) {
      if (!alreadyInitialized) {
        window.localStorage.setItem(WORKSPACE_INITIALIZED_KEY, '1')
      }
      return
    }

    const now = new Date().toISOString()
    localAssistantRepository.saveConfig({
      ...HOPE_FOUNDATION_DEMO_CONFIG,
      updatedAt: now,
    })
    localAssistantRepository.saveEntries(createHopeFoundationDemoEntries())
    localAnnouncementRepository.saveAll(createHopeFoundationDemoAnnouncements())

    const currentSettings = localSettingsRepository.load()
    localSettingsRepository.save({
      ...DEFAULT_SETTINGS,
      ...currentSettings,
      organisationName:
        currentSettings.organisationName.trim() || 'Hope Foundation',
      protectedTerms: Array.from(
        new Set([
          ...currentSettings.protectedTerms,
          ...HOPE_FOUNDATION_PROTECTED_TERMS,
        ]),
      ).slice(0, 30),
    })

    window.localStorage.setItem(WORKSPACE_INITIALIZED_KEY, '1')
  } catch {
    // Ignore storage access restrictions
  }
}
