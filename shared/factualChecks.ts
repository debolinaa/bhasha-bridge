/**
 * Deterministic factual-preservation checks for nonprofit announcements.
 *
 * Architectural design adapted from Patois Labs' Localization OS
 * (Apache-2.0: app/services/checks.py, qa.py, lqa_safety.py — see THIRD_PARTY_NOTICES.md),
 * extended for English, Hindi (Devanagari), and Bengali scripts.
 *
 * Principles:
 * 1. Deterministic & zero-latency: never calls an LLM, runs both server-side after
 *    generation and client-side live while staff edit.
 * 2. Script-aware numerals: normalises Devanagari (०-९) and Bengali (০-৯) digits to
 *    ASCII (0-9) so legitimate script localisation never causes false alarms.
 * 3. Non-blocking human-first policy: only empty output is an `error`; all other findings
 *    are calm `warning` review prompts so staff stay in complete control.
 */

import type {
  FactualCheckSummary,
  FactualFinding,
  LanguageCode,
} from './types.ts'

const DEVANAGARI_ZERO = 0x0966
const BENGALI_ZERO = 0x09e6

const APOSTROPHES_RE = /[’ʼ‘´`]/g
const HYPHENS_RE = /[‐‑‒–—−]/g
const SPACES_RE = /[\u00a0\u202f\u2007\u2009\u200a\u2005\u2004\u2003\u2002]/g

/**
 * Converts Devanagari (०-९) and Bengali (০-৯) numerals to ASCII digits (0-9).
 */
export function normalizeIndicDigits(text: string): string {
  let out = ''
  for (let i = 0; i < text.length; i++) {
    const code = text.charCodeAt(i)
    if (code >= DEVANAGARI_ZERO && code <= DEVANAGARI_ZERO + 9) {
      out += String(code - DEVANAGARI_ZERO)
    } else if (code >= BENGALI_ZERO && code <= BENGALI_ZERO + 9) {
      out += String(code - BENGALI_ZERO)
    } else {
      out += text[i]
    }
  }
  return out
}

/**
 * Typography-insensitive Unicode NFKC folding (adapted from Localization OS lqa_safety._fold).
 */
export function foldTypography(text: string, casefold = true): string {
  let out = normalizeIndicDigits(text || '').normalize('NFKC')
  if (casefold) {
    out = out.toLowerCase()
  }
  out = out
    .replace(APOSTROPHES_RE, "'")
    .replace(HYPHENS_RE, '-')
    .replace(SPACES_RE, ' ')
    .replace(/\s+/g, ' ')
  return out
}

const URL_RE = /\b(?:https?:\/\/|www\.)[^\s<>()]+/gi
const EMAIL_RE = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g
const TIME_RE = /(?<!\d)(\d{1,2}):(\d{2})(?!\d)/g
// Matches Indian mobile numbers (e.g. 98300-41205, +91 98300 41205, 9830041205)
// and landline/helpline runs of 7-13 digits with optional separators.
const PHONE_RE = /(?<!\d)(?:\+?\d{1,3}[\s-]?)?(?:\d[\s-]?){7,12}\d(?!\d)/g
// Matches numeric tokens including Indian (1,20,000) and Western (1,200.50) grouping.
const NUMBER_RE = /(?<!\d)(?:\d{1,3}(?:,\d{2,3})+|\d+)(?:\.\d+)?(?!\d)/g

function extractUrls(text: string): string[] {
  const matches = normalizeIndicDigits(text).match(URL_RE) ?? []
  return Array.from(
    new Set(matches.map((u) => u.replace(/[.,;:!?)]+$/, ''))),
  )
}

function extractEmails(text: string): string[] {
  const matches = normalizeIndicDigits(text).match(EMAIL_RE) ?? []
  return Array.from(new Set(matches.map((e) => e.toLowerCase())))
}

function extractTimes(text: string): { raw: string; normalized: string }[] {
  const norm = normalizeIndicDigits(text)
  const seen = new Set<string>()
  const result: { raw: string; normalized: string }[] = []

  for (const match of norm.matchAll(TIME_RE)) {
    const hours = Number.parseInt(match[1], 10)
    const minutes = match[2]
    if (hours > 24 || Number.parseInt(minutes, 10) > 59) continue
    const key = `${hours}:${minutes}`
    if (!seen.has(key)) {
      seen.add(key)
      result.push({ raw: match[0], normalized: key })
    }
  }
  return result
}

function extractPhones(text: string): { raw: string; digits: string }[] {
  const norm = normalizeIndicDigits(text)
  // Mask URLs first so long numeric IDs in URLs are not treated as phone numbers
  const masked = norm.replace(URL_RE, ' ')
  const seen = new Set<string>()
  const result: { raw: string; digits: string }[] = []

  for (const match of masked.matchAll(PHONE_RE)) {
    const raw = match[0].trim()
    // Skip date-like patterns such as 18-05-2026 or 2026-05-18
    if (/^\d{1,4}[-/]\d{1,2}[-/]\d{2,4}$/.test(raw)) continue
    const digits = raw.replace(/\D/g, '')
    if (digits.length < 7 || digits.length > 13) continue
    if (!seen.has(digits)) {
      seen.add(digits)
      result.push({ raw, digits })
    }
  }
  return result
}

function parseNumericValue(token: string): number | null {
  const cleaned = token.replace(/,/g, '')
  const val = Number(cleaned)
  return Number.isFinite(val) ? val : null
}

function extractStandaloneNumbers(text: string): { raw: string; value: number }[] {
  const norm = normalizeIndicDigits(text)
  // Mask URLs, emails, phones, and times before scanning prose numbers
  let masked = norm
    .replace(URL_RE, ' ')
    .replace(EMAIL_RE, ' ')
    .replace(TIME_RE, ' ')

  for (const phone of extractPhones(norm)) {
    masked = masked.split(phone.raw).join(' ')
  }

  const seen = new Set<number>()
  const result: { raw: string; value: number }[] = []
  for (const match of masked.matchAll(NUMBER_RE)) {
    const raw = match[0]
    const value = parseNumericValue(raw)
    if (value === null) continue
    if (!seen.has(value)) {
      seen.add(value)
      result.push({ raw, value })
    }
  }
  return result
}

function phoneDigitsPresent(targetText: string, expectedDigits: string): boolean {
  const targetNorm = normalizeIndicDigits(targetText)
  // Compare stripped digit sequences within target phone-like runs AND full digit stream
  const targetPhones = extractPhones(targetNorm)
  if (
    targetPhones.some(
      (p) =>
        p.digits === expectedDigits ||
        p.digits.endsWith(expectedDigits) ||
        expectedDigits.endsWith(p.digits),
    )
  ) {
    return true
  }
  const allTargetDigits = targetNorm.replace(/\D/g, '')
  return allTargetDigits.includes(expectedDigits)
}

function timePresent(targetText: string, expectedNormalized: string): boolean {
  const [hStr, mStr] = expectedNormalized.split(':')
  const h = Number.parseInt(hStr, 10)
  const targetTimes = extractTimes(targetText)

  // Accept exact 12h/24h equivalent (e.g. 2:00 PM -> 14:00 or 2:00)
  for (const t of targetTimes) {
    const [thStr, tmStr] = t.normalized.split(':')
    const th = Number.parseInt(thStr, 10)
    if (tmStr !== mStr) continue
    if (th === h || th === (h + 12) % 24 || (th + 12) % 24 === h) {
      return true
    }
  }

  // Also accept when ":00" is naturally rendered as bare hour in Hindi/Bengali
  // (e.g. "2:00 PM" -> "दोपहर 2 बजे" / "দুপুর ২টা")
  if (mStr === '00') {
    const targetNums = extractStandaloneNumbers(targetText)
    if (
      targetNums.some(
        (n) => n.value === h || n.value === (h + 12) % 24 || (n.value + 12) % 24 === h,
      )
    ) {
      return true
    }
  }

  return false
}

export interface FactualCheckInput {
  sourceText: string
  translatedText: string
  sourceLanguage: LanguageCode
  targetLanguage: LanguageCode
  protectedTerms?: string[]
}

/**
 * Runs deterministic factual-preservation checks comparing an original announcement
 * against a translated/simplified version.
 */
export function runFactualChecks({
  sourceText,
  translatedText,
  sourceLanguage,
  targetLanguage,
  protectedTerms = [],
}: FactualCheckInput): FactualCheckSummary {
  const findings: FactualFinding[] = []
  let checkedCount = 0

  const trimmedSource = sourceText.trim()
  const trimmedTarget = translatedText.trim()

  // 1. Empty check (precision: exact)
  checkedCount += 1
  if (!trimmedTarget) {
    findings.push({
      checkId: 'empty',
      severity: 'error',
      precision: 'exact',
      message: 'This translation is empty. Enter a message or reset to the AI draft.',
    })
    return { checkedCount, findings }
  }

  // 2. Untranslated check when source != target (advisory)
  if (sourceLanguage !== targetLanguage) {
    checkedCount += 1
    if (foldTypography(trimmedSource) === foldTypography(trimmedTarget)) {
      findings.push({
        checkId: 'untranslated',
        severity: 'warning',
        precision: 'advisory',
        message: 'Text appears identical to the original language. Please verify it was translated.',
      })
    }
  }

  // 3. Phone & helpline numbers
  const sourcePhones = extractPhones(trimmedSource)
  for (const phone of sourcePhones) {
    checkedCount += 1
    if (!phoneDigitsPresent(trimmedTarget, phone.digits)) {
      findings.push({
        checkId: 'phone',
        severity: 'warning',
        precision: 'exact',
        expected: phone.raw,
        message: `Phone/contact number "${phone.raw}" was not found in this translation.`,
      })
    }
  }

  // 4. Times (e.g., 9:30, 2:00)
  const sourceTimes = extractTimes(trimmedSource)
  for (const time of sourceTimes) {
    checkedCount += 1
    if (!timePresent(trimmedTarget, time.normalized)) {
      findings.push({
        checkId: 'time',
        severity: 'warning',
        precision: 'advisory',
        expected: time.raw,
        message: `Time "${time.raw}" may be missing or changed — please verify.`,
      })
    }
  }

  // 5. URLs & Emails
  const foldedTarget = foldTypography(trimmedTarget)
  for (const url of extractUrls(trimmedSource)) {
    checkedCount += 1
    if (!foldedTarget.includes(foldTypography(url))) {
      findings.push({
        checkId: 'url',
        severity: 'warning',
        precision: 'exact',
        expected: url,
        message: `Link "${url}" was not found in this translation.`,
      })
    }
  }
  for (const email of extractEmails(trimmedSource)) {
    checkedCount += 1
    if (!foldedTarget.includes(email)) {
      findings.push({
        checkId: 'url',
        severity: 'warning',
        precision: 'exact',
        expected: email,
        message: `Email "${email}" was not found in this translation.`,
      })
    }
  }

  // 6. Standalone numeric values (dates, ages, fees, ward numbers)
  const sourceNumbers = extractStandaloneNumbers(trimmedSource)
  const targetNumbers = extractStandaloneNumbers(trimmedTarget)
  const targetNumberSet = new Set(targetNumbers.map((n) => n.value))

  for (const num of sourceNumbers) {
    checkedCount += 1
    if (!targetNumberSet.has(num.value)) {
      findings.push({
        checkId: 'number',
        severity: 'warning',
        precision: 'advisory',
        expected: num.raw,
        message: `Number "${num.raw}" from the original notice was not matched — verify dates, fees, or quantities.`,
      })
    }
  }

  // 7. Protected / Do-Not-Translate (DNT) terms configured by the organisation
  const foldedSource = foldTypography(trimmedSource)
  for (const rawTerm of protectedTerms) {
    const term = rawTerm.trim()
    if (!term) continue
    const foldedTerm = foldTypography(term)
    // Only check terms that actually appear in the original announcement
    if (!foldedSource.includes(foldedTerm)) continue
    checkedCount += 1
    if (!foldedTarget.includes(foldedTerm)) {
      findings.push({
        checkId: 'protected_term',
        severity: 'warning',
        precision: 'advisory',
        expected: term,
        message: `Protected term "${term}" does not appear verbatim — check spelling or transliteration.`,
      })
    }
  }

  return { checkedCount, findings }
}
