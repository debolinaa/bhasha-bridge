import type { LanguageCode } from '@shared/types'

export interface FollowUpSuggestionChip {
  text: string
  language: LanguageCode
  isLanguageSwitch: boolean
}

/**
 * Natural, conversational language-switching prompts for each supported
 * language. Phrasings rotate across conversation turns so the assistant
 * never feels repetitive.
 */
export const LANGUAGE_SWITCH_PROMPTS: Record<LanguageCode, readonly string[]> =
  {
    bn: ['বাংলায় বলবেন?', 'একটু বাংলায় বুঝিয়ে বলবেন?'],
    hi: ['हिंदी में समझाएँगे?', 'थोड़ा हिंदी में बताएँगे?'],
    en: ['Could you explain in English?', 'Can you share this in English?'],
  }

/**
 * Preferred rotation order when picking alternative languages to surface.
 * Placing regional languages first naturally showcases Bengali/Hindi on
 * English turns, while still rotating cleanly on every turn.
 */
const LANGUAGE_DISPLAY_PRIORITY: readonly LanguageCode[] = ['bn', 'hi', 'en']

const MAX_TOTAL_CHIPS = 4

/**
 * Combines contextual topic follow-ups with 1–2 natural rotating
 * language-switching chips for the *other* supported languages (never
 * suggesting the currently active language), while capping total chips
 * so the chat remains clean and uncrowded.
 */
export function buildFollowUpSuggestions(
  baseFollowUps: readonly string[],
  activeLanguage: LanguageCode,
  supportedLanguages: readonly LanguageCode[],
  turnIndex: number,
): FollowUpSuggestionChip[] {
  const uniqueSupported = new Set<LanguageCode>(supportedLanguages)
  const otherLanguages = LANGUAGE_DISPLAY_PRIORITY.filter(
    (code) => code !== activeLanguage && uniqueSupported.has(code),
  )

  // Deduplicate incoming topic follow-ups
  const seen = new Set<string>()
  const cleanedTopics: string[] = []
  for (const raw of baseFollowUps) {
    const trimmed = raw.trim()
    if (!trimmed) continue
    const key = trimmed.toLowerCase()
    if (seen.has(key)) continue
    seen.add(key)
    cleanedTopics.push(trimmed)
  }

  if (otherLanguages.length === 0) {
    return cleanedTopics.slice(0, 3).map((text) => ({
      text,
      language: activeLanguage,
      isLanguageSwitch: false,
    }))
  }

  // Zero-based rotation step (turn 1 -> 0, turn 2 -> 1, ...)
  const step = Math.max(0, Math.floor(turnIndex) - 1)

  // Show a small, rotating selection rather than every language option on every turn:
  // - Turns 1, 4, 7... (step % 3 === 0): show up to 2 other languages (e.g., Bengali + Hindi)
  // - Other turns: show 1 rotated other language so the chip row stays light & varied
  const desiredSwitchCount =
    step % 3 === 0 ? Math.min(2, otherLanguages.length) : 1

  const maxTopicCount = Math.max(1, MAX_TOTAL_CHIPS - desiredSwitchCount)
  const chips: FollowUpSuggestionChip[] = cleanedTopics
    .slice(0, maxTopicCount)
    .map((text) => ({
      text,
      language: activeLanguage,
      isLanguageSwitch: false,
    }))

  const switchCount = Math.min(
    desiredSwitchCount,
    otherLanguages.length,
    MAX_TOTAL_CHIPS - chips.length,
  )

  // Vary the phrasing cleanly across turns so both natural variants appear over time
  const phraseSlot = step % 3 === 0 ? Math.floor(step / 3) : Math.floor(step / 3) + 1

  for (let i = 0; i < switchCount; i++) {
    const targetLang = otherLanguages[(step + i) % otherLanguages.length]
    const pool = LANGUAGE_SWITCH_PROMPTS[targetLang]
    const prompt = pool[phraseSlot % pool.length]
    chips.push({
      text: prompt,
      language: targetLang,
      isLanguageSwitch: true,
    })
  }

  return chips
}
