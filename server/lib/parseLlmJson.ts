/**
 * Tolerant, linear-time balanced-bracket JSON extractor for LLM outputs.
 *
 * Adapted from Patois Labs' Localization OS (`app/services/llm_json.py`, Apache-2.0 —
 * see THIRD_PARTY_NOTICES.md). Handles markdown fences or prose wrappers while
 * refusing truncated JSON payloads (unclosed bracket frontier).
 */

export class LlmJsonParseError extends Error {
  truncated: boolean

  constructor(message: string, truncated = false) {
    super(message)
    this.name = 'LlmJsonParseError'
    this.truncated = truncated
  }
}

const CLOSERS: Record<string, string> = { '{': '}', '[': ']' }

function matchBracket(input: string, start: number): number | null {
  const openChar = input[start]
  const closeChar = CLOSERS[openChar]
  if (!closeChar) return null

  let depth = 0
  let inString = false
  let escaped = false

  for (let i = start; i < input.length; i++) {
    const ch = input[i]
    if (inString) {
      if (escaped) {
        escaped = false
      } else if (ch === '\\') {
        escaped = true
      } else if (ch === '"') {
        inString = false
      }
    } else if (ch === '"') {
      inString = true
    } else if (ch === openChar) {
      depth += 1
    } else if (ch === closeChar) {
      depth -= 1
      if (depth === 0) return i
    }
  }

  return null
}

/**
 * Extracts and parses a JSON object from an LLM text response.
 * Fast-paths clean JSON; otherwise scans top-level balanced spans and rejects
 * truncated responses where an opener never closes.
 */
export function parseLlmJson<T = unknown>(raw: string): T {
  const trimmed = raw.trim()
  if (!trimmed) {
    throw new LlmJsonParseError('LLM returned empty output.', false)
  }

  // Fast path: clean JSON
  try {
    return JSON.parse(trimmed) as T
  } catch {
    // Fall through to balanced-bracket recovery
  }

  const spans: Array<{ start: number; text: string }> = []
  let unclosedAt: number | null = null
  let i = 0

  while (i < trimmed.length) {
    const ch = trimmed[i]
    if (ch in CLOSERS) {
      const end = matchBracket(trimmed, i)
      if (end === null) {
        if (unclosedAt === null) {
          unclosedAt = i
        }
      } else {
        spans.push({ start: i, text: trimmed.slice(i, end + 1) })
        i = end + 1
        continue
      }
    }
    i += 1
  }

  if (unclosedAt !== null && spans.length === 0) {
    throw new LlmJsonParseError(
      'LLM JSON response appears truncated before closing.',
      true,
    )
  }

  // Prefer the last valid object/array before any truncation frontier
  const usableSpans =
    unclosedAt === null
      ? spans
      : spans.filter((span) => span.start < unclosedAt)

  for (let idx = usableSpans.length - 1; idx >= 0; idx--) {
    try {
      return JSON.parse(usableSpans[idx].text) as T
    } catch {
      // Try next candidate
    }
  }

  throw new LlmJsonParseError(
    unclosedAt !== null
      ? 'LLM JSON response was truncated and could not be parsed.'
      : 'No valid JSON payload found in LLM response.',
    unclosedAt !== null,
  )
}
