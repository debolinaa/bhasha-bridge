export type ChittiPose =
  | 'climb-back'
  | 'pullup-back'
  | 'turnaround-back'
  | 'turnaround-front'
  | 'stand-look'
  | 'raise'
  | 'wave'
  | 'lower'
  | 'turn-exit'
  | 'walk'

export const LEGACY_WALKBY_STORAGE_KEY =
  'bhashabridge.chitthi.walkby.lastShown'

/** Exact approved refined Card Climber timeline offsets (ms) */
export const CHITTI_CLIMBER_TIMINGS_MS = {
  climbUpEnd: 2300,
  pullUpEnd: 2850,
  turnaroundEnd: 3350,
  standLookEnd: 4200,
  raiseEnd: 4550,
  waveEnd: 6100,
  lowerEnd: 6500,
  turnExitEnd: 6850,
  walkExitEnd: 11050,
  total: 11200,
} as const

export interface ChittiStageGeometry {
  stageW: number
  stageH: number
  cardLeft: number
  cardTop: number
  cardBottom: number
  cardWidth: number
  size: number
}

export interface ChittiFrame {
  x: number
  y: number
  pose: ChittiPose
  scaleX: number
  visible: boolean
}

function easeOutCubic(t: number): number {
  return 1 - (1 - t) ** 3
}

function easeInOutQuad(t: number): number {
  return t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t
}

/**
 * Rhythmic climbing progress curve: pairs steady upward ascent with subtle
 * alternating pull-up steps so Chitti visibly grips and climbs the card edge
 * rather than floating upward uniformly.
 */
function climbingProgress(t: number): number {
  const steps = 4
  const stepWave = Math.sin(t * steps * Math.PI * 2) * 0.022 * Math.sin(t * Math.PI)
  return Math.max(0, Math.min(1, t + stepWave))
}

/**
 * Pure card-relative frame sampler for the approved refined Chitti greeting:
 * 1. Climbs the target card's left edge with its back facing the viewer
 * 2. Pulls onto the card's top border
 * 3. Turns around smoothly to face the visitor
 * 4. Stands securely with feet pixel-flush on the card top border, blinks & waves
 * 5. Lowers hand & turns toward the right exit direction
 * 6. Walks naturally along the card edge until 100% past the right boundary (no fade-out)
 * 7. Disappears only after completely leaving the visible Dashboard area
 */
export function sampleCardClimberFrame(
  ms: number,
  geometry: ChittiStageGeometry,
): ChittiFrame {
  const { stageW, cardLeft, cardTop, cardBottom, cardWidth, size } = geometry

  // Bottom of Chitti's shoes inside the 120x120 SVG viewBox sits at y = 104
  const feetY = size * (104 / 120)

  // All anchors derive directly from the live target card bounds so scrolling
  // or responsive layout changes move Chitti in exact 1:1 lockstep with the card.
  const climbX = Math.max(2, cardLeft - size * 0.28)
  const startY = cardBottom - size * 0.12
  const topReachY = cardTop - feetY + size * 0.2
  const perchX = cardLeft + Math.min(28, cardWidth * 0.12)
  const perchY = cardTop - feetY
  const exitX = stageW + 28

  const tMs = Math.max(0, ms)

  // 1. Back-facing climb up the actual card edge
  if (tMs < CHITTI_CLIMBER_TIMINGS_MS.climbUpEnd) {
    const t = climbingProgress(tMs / CHITTI_CLIMBER_TIMINGS_MS.climbUpEnd)
    return {
      x: climbX,
      y: lerp(startY, topReachY, t),
      pose: 'climb-back',
      scaleX: 1,
      visible: true,
    }
  }

  // 2. Pull neatly onto the top border of the card
  if (tMs < CHITTI_CLIMBER_TIMINGS_MS.pullUpEnd) {
    const t = easeOutCubic(
      (tMs - CHITTI_CLIMBER_TIMINGS_MS.climbUpEnd) /
        (CHITTI_CLIMBER_TIMINGS_MS.pullUpEnd -
          CHITTI_CLIMBER_TIMINGS_MS.climbUpEnd),
    )
    const arc = Math.sin(t * Math.PI) * 12
    return {
      x: lerp(climbX, perchX, t),
      y: lerp(topReachY, perchY, t) - arc,
      pose: 'pullup-back',
      scaleX: 1,
      visible: true,
    }
  }

  // 3. Smooth 2D turnaround on top of the card (back -> front)
  if (tMs < CHITTI_CLIMBER_TIMINGS_MS.turnaroundEnd) {
    const t =
      (tMs - CHITTI_CLIMBER_TIMINGS_MS.pullUpEnd) /
      (CHITTI_CLIMBER_TIMINGS_MS.turnaroundEnd -
        CHITTI_CLIMBER_TIMINGS_MS.pullUpEnd)
    if (t < 0.5) {
      return {
        x: perchX,
        y: perchY,
        pose: 'turnaround-back',
        scaleX: lerp(1, 0.1, t / 0.5),
        visible: true,
      }
    }
    return {
      x: perchX,
      y: perchY,
      pose: 'turnaround-front',
      scaleX: lerp(0.1, 1, (t - 0.5) / 0.5),
      visible: true,
    }
  }

  // 4. Stand securely on the card, make eye contact & blink
  if (tMs < CHITTI_CLIMBER_TIMINGS_MS.standLookEnd) {
    return {
      x: perchX,
      y: perchY,
      pose: 'stand-look',
      scaleX: 1,
      visible: true,
    }
  }

  // 5a. Raise right hand smoothly
  if (tMs < CHITTI_CLIMBER_TIMINGS_MS.raiseEnd) {
    return {
      x: perchX,
      y: perchY,
      pose: 'raise',
      scaleX: 1,
      visible: true,
    }
  }

  // 5b. Friendly wave
  if (tMs < CHITTI_CLIMBER_TIMINGS_MS.waveEnd) {
    return {
      x: perchX,
      y: perchY,
      pose: 'wave',
      scaleX: 1,
      visible: true,
    }
  }

  // 6. Stop waving & lower right hand
  if (tMs < CHITTI_CLIMBER_TIMINGS_MS.lowerEnd) {
    return {
      x: perchX,
      y: perchY,
      pose: 'lower',
      scaleX: 1,
      visible: true,
    }
  }

  // 7. Turn toward exit direction
  if (tMs < CHITTI_CLIMBER_TIMINGS_MS.turnExitEnd) {
    return {
      x: perchX,
      y: perchY,
      pose: 'turn-exit',
      scaleX: 1,
      visible: true,
    }
  }

  // 8. Walk horizontally along the card top edge until 100% past the right edge
  if (tMs < CHITTI_CLIMBER_TIMINGS_MS.walkExitEnd) {
    const t = easeInOutQuad(
      (tMs - CHITTI_CLIMBER_TIMINGS_MS.turnExitEnd) /
        (CHITTI_CLIMBER_TIMINGS_MS.walkExitEnd -
          CHITTI_CLIMBER_TIMINGS_MS.turnExitEnd),
    )
    return {
      x: lerp(perchX, exitX, t),
      y: perchY,
      pose: 'walk',
      scaleX: 1,
      visible: true,
    }
  }

  return {
    x: exitX,
    y: perchY,
    pose: 'walk',
    scaleX: 1,
    visible: false,
  }
}

/**
 * In-memory single-instance playback lock.
 * - Prevents duplicate simultaneous animations.
 * - Resets automatically on browser reload so reloading never locks Chitti out.
 * - Always released on unmount/cleanup (StrictMode safe) and on completion.
 */
let activeRunToken: number | null = null
let nextRunToken = 1

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined') return true
  return (
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  )
}

export function clearLegacyWalkbyCooldownFlag(): void {
  if (typeof window === 'undefined') return
  try {
    window.sessionStorage.removeItem(LEGACY_WALKBY_STORAGE_KEY)
  } catch {
    // Ignore storage access restrictions
  }
}

export function isChittiGreetingRunning(): boolean {
  return activeRunToken !== null
}

/** Test helper to simulate a fresh page load / reset module state */
export function resetChittiGreetingForTests(): void {
  activeRunToken = null
}

export interface StartCardClimberOptions {
  measureGeometry: () => ChittiStageGeometry
  onFrame: (frame: ChittiFrame) => void
  onComplete: () => void
  reducedMotion?: boolean
  requestFrame?: (cb: (now: number) => void) => number
  cancelFrame?: (id: number) => void
}

export interface ChittiGreetingHandle {
  started: boolean
  /** Marks cached card geometry dirty so the next rAF re-measures without extra layout thrash */
  markGeometryDirty: () => void
  cancel: () => void
}

/**
 * Drives the approved Chitti Card Climber sequence via a single rAF timeline.
 * Re-measures the target card ONLY when scroll, resize, or layout changes mark
 * geometry dirty — keeping Chitti pixel-locked to the card with minimal layout work.
 */
export function startChittiCardClimber(
  options: StartCardClimberOptions,
): ChittiGreetingHandle {
  const isReduced = options.reducedMotion ?? prefersReducedMotion()
  if (isReduced || activeRunToken !== null) {
    return {
      started: false,
      markGeometryDirty: () => {},
      cancel: () => {},
    }
  }

  clearLegacyWalkbyCooldownFlag()

  const runToken = nextRunToken++
  activeRunToken = runToken

  const reqFrame =
    options.requestFrame ??
    ((cb: (now: number) => void) => window.requestAnimationFrame(cb))
  const cancelFrame =
    options.cancelFrame ?? ((id: number) => window.cancelAnimationFrame(id))

  let cancelled = false
  let rafId: number | null = null
  let startTime: number | null = null
  let geometryDirty = true
  let cachedGeometry: ChittiStageGeometry | null = null

  const tick = (now: number) => {
    if (cancelled || activeRunToken !== runToken) return

    if (startTime === null) {
      startTime = now
    }

    if (geometryDirty || cachedGeometry === null) {
      cachedGeometry = options.measureGeometry()
      geometryDirty = false
    }

    const elapsed = Math.max(0, now - startTime)
    const frame = sampleCardClimberFrame(elapsed, cachedGeometry)
    options.onFrame(frame)

    if (elapsed < CHITTI_CLIMBER_TIMINGS_MS.total) {
      rafId = reqFrame(tick)
    } else {
      rafId = null
      if (activeRunToken === runToken) {
        activeRunToken = null
      }
      options.onComplete()
    }
  }

  rafId = reqFrame(tick)

  return {
    started: true,
    markGeometryDirty: () => {
      geometryDirty = true
    },
    cancel: () => {
      cancelled = true
      if (rafId !== null) {
        cancelFrame(rafId)
        rafId = null
      }
      if (activeRunToken === runToken) {
        activeRunToken = null
      }
    },
  }
}
