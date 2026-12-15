import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import {
  CHITTI_CLIMBER_TIMINGS_MS,
  isChittiGreetingRunning,
  resetChittiGreetingForTests,
  sampleCardClimberFrame,
  startChittiCardClimber,
  type ChittiFrame,
  type ChittiStageGeometry,
} from '../src/lib/chitthiWalkby'

const DESKTOP_GEOMETRY: ChittiStageGeometry = {
  stageW: 1000,
  stageH: 640,
  cardLeft: 56,
  cardTop: 220,
  cardBottom: 340,
  cardWidth: 888,
  size: 108,
}

const MOBILE_GEOMETRY: ChittiStageGeometry = {
  stageW: 390,
  stageH: 520,
  cardLeft: 16,
  cardTop: 185,
  cardBottom: 345,
  cardWidth: 358,
  size: 88,
}

function createManualRafDriver() {
  let nextId = 1
  const callbacks = new Map<number, (now: number) => void>()

  return {
    requestFrame(cb: (now: number) => void) {
      const id = nextId++
      callbacks.set(id, cb)
      return id
    },
    cancelFrame(id: number) {
      callbacks.delete(id)
    },
    step(now: number) {
      const pending = Array.from(callbacks.entries())
      callbacks.clear()
      for (const [, cb] of pending) {
        cb(now)
      }
    },
    pendingCount() {
      return callbacks.size
    },
  }
}

describe('Chitti refined Card Climber timeline & card-relative tracking', () => {
  beforeEach(() => {
    resetChittiGreetingForTests()
  })

  afterEach(() => {
    resetChittiGreetingForTests()
  })

  it('plays the complete back-climb -> turnaround -> stand & wave -> walk completely off-screen sequence', () => {
    const start = sampleCardClimberFrame(0, DESKTOP_GEOMETRY)
    const midClimb = sampleCardClimberFrame(1150, DESKTOP_GEOMETRY)
    const pullUp = sampleCardClimberFrame(2500, DESKTOP_GEOMETRY)
    const turnBack = sampleCardClimberFrame(2950, DESKTOP_GEOMETRY)
    const turnFront = sampleCardClimberFrame(3200, DESKTOP_GEOMETRY)
    const standLook = sampleCardClimberFrame(3600, DESKTOP_GEOMETRY)
    const raise = sampleCardClimberFrame(4350, DESKTOP_GEOMETRY)
    const wave = sampleCardClimberFrame(5200, DESKTOP_GEOMETRY)
    const lower = sampleCardClimberFrame(6250, DESKTOP_GEOMETRY)
    const turnExit = sampleCardClimberFrame(6650, DESKTOP_GEOMETRY)
    const midWalk = sampleCardClimberFrame(8800, DESKTOP_GEOMETRY)
    const nearExit = sampleCardClimberFrame(11000, DESKTOP_GEOMETRY)
    const afterExit = sampleCardClimberFrame(11200, DESKTOP_GEOMETRY)

    expect(start.pose).toBe('climb-back')
    expect(midClimb.pose).toBe('climb-back')
    expect(midClimb.y).toBeLessThan(start.y)
    expect(pullUp.pose).toBe('pullup-back')
    expect(turnBack.pose).toBe('turnaround-back')
    expect(turnBack.scaleX).toBeLessThan(1)
    expect(turnFront.pose).toBe('turnaround-front')
    expect(turnFront.scaleX).toBeLessThan(1)
    expect(standLook.pose).toBe('stand-look')
    expect(standLook.scaleX).toBe(1)
    expect(raise.pose).toBe('raise')
    expect(wave.pose).toBe('wave')
    expect(lower.pose).toBe('lower')
    expect(turnExit.pose).toBe('turn-exit')

    // Feet sit pixel-flush on exact cardTop border (viewBox shoe bottom is y=104/120)
    const expectedFeetY = DESKTOP_GEOMETRY.size * (104 / 120)
    expect(standLook.y + expectedFeetY).toBeCloseTo(DESKTOP_GEOMETRY.cardTop, 4)

    // Walks horizontally at exact card top edge until 100% past right edge (no early fade-out)
    expect(midWalk.pose).toBe('walk')
    expect(midWalk.y).toBe(standLook.y)
    expect(midWalk.x).toBeGreaterThan(standLook.x)
    expect(nearExit.visible).toBe(true)
    expect(nearExit.x).toBeGreaterThan(DESKTOP_GEOMETRY.stageW)

    // Disappears only after completely off-screen
    expect(afterExit.visible).toBe(false)
    expect(afterExit.x).toBeGreaterThanOrEqual(DESKTOP_GEOMETRY.stageW + 28)
  })

  it('grounds Chitti flush on the card at mobile viewport dimensions too', () => {
    const mobileStand = sampleCardClimberFrame(3600, MOBILE_GEOMETRY)
    const expectedMobileFeetY = MOBILE_GEOMETRY.size * (104 / 120)
    expect(mobileStand.y + expectedMobileFeetY).toBeCloseTo(
      MOBILE_GEOMETRY.cardTop,
      4,
    )
    expect(mobileStand.x).toBeGreaterThanOrEqual(MOBILE_GEOMETRY.cardLeft)
  })

  it('tracks live card scrolling via markGeometryDirty without unnecessary layout recalculations on idle frames', () => {
    const raf = createManualRafDriver()
    const frames: ChittiFrame[] = []
    let measureCalls = 0
    let scrollOffset = 0

    const handle = startChittiCardClimber({
      measureGeometry: () => {
        measureCalls += 1
        return {
          ...DESKTOP_GEOMETRY,
          cardTop: DESKTOP_GEOMETRY.cardTop - scrollOffset,
          cardBottom: DESKTOP_GEOMETRY.cardBottom - scrollOffset,
        }
      },
      onFrame: (f) => frames.push(f),
      onComplete: () => {},
      reducedMotion: false,
      requestFrame: raf.requestFrame,
      cancelFrame: raf.cancelFrame,
    })

    expect(handle.started).toBe(true)

    // Initial frame measures once
    raf.step(0)
    raf.step(3600) // standing on card, no scroll yet -> should NOT re-measure!
    expect(measureCalls).toBe(1)
    const yBeforeScroll = frames[frames.length - 1].y

    // User scrolls down 85px -> card moves up 85px -> markGeometryDirty triggers re-measure on next rAF
    scrollOffset = 85
    handle.markGeometryDirty()
    raf.step(4800) // waving while scrolled
    expect(measureCalls).toBe(2)
    const yAfterScroll = frames[frames.length - 1].y

    // Chitti moves in exact 1:1 pixel lockstep with the card!
    expect(yAfterScroll).toBeCloseTo(yBeforeScroll - 85, 4)

    // Idle frame after scroll does not re-measure unnecessarily
    raf.step(5200)
    expect(measureCalls).toBe(2)

    handle.cancel()
  })

  it('survives React StrictMode double-mount (mount -> cleanup -> remount) cleanly', () => {
    const raf = createManualRafDriver()
    let completed = 0

    const first = startChittiCardClimber({
      measureGeometry: () => DESKTOP_GEOMETRY,
      onFrame: () => {},
      onComplete: () => {
        completed += 1
      },
      reducedMotion: false,
      requestFrame: raf.requestFrame,
      cancelFrame: raf.cancelFrame,
    })
    expect(first.started).toBe(true)

    first.cancel()
    expect(isChittiGreetingRunning()).toBe(false)
    expect(raf.pendingCount()).toBe(0)

    const second = startChittiCardClimber({
      measureGeometry: () => DESKTOP_GEOMETRY,
      onFrame: () => {},
      onComplete: () => {
        completed += 1
      },
      reducedMotion: false,
      requestFrame: raf.requestFrame,
      cancelFrame: raf.cancelFrame,
    })
    expect(second.started).toBe(true)

    raf.step(0)
    raf.step(CHITTI_CLIMBER_TIMINGS_MS.total)
    expect(completed).toBe(1)
    expect(isChittiGreetingRunning()).toBe(false)
  })

  it('replays reliably across repeated browser reloads and Dashboard re-entries', () => {
    for (let run = 1; run <= 3; run++) {
      const raf = createManualRafDriver()
      let completed = 0

      const handle = startChittiCardClimber({
        measureGeometry: () => DESKTOP_GEOMETRY,
        onFrame: () => {},
        onComplete: () => {
          completed += 1
        },
        reducedMotion: false,
        requestFrame: raf.requestFrame,
        cancelFrame: raf.cancelFrame,
      })

      expect(handle.started).toBe(true)
      raf.step(0)
      raf.step(CHITTI_CLIMBER_TIMINGS_MS.total)
      expect(completed).toBe(1)
      expect(isChittiGreetingRunning()).toBe(false)
    }
  })

  it('cancels cleanly when navigating away mid-animation and replays on return', () => {
    const raf = createManualRafDriver()
    let firstCompleted = 0

    const visit1 = startChittiCardClimber({
      measureGeometry: () => DESKTOP_GEOMETRY,
      onFrame: () => {},
      onComplete: () => {
        firstCompleted += 1
      },
      reducedMotion: false,
      requestFrame: raf.requestFrame,
      cancelFrame: raf.cancelFrame,
    })

    raf.step(0)
    raf.step(3600)
    visit1.cancel()
    expect(isChittiGreetingRunning()).toBe(false)
    expect(raf.pendingCount()).toBe(0)
    expect(firstCompleted).toBe(0)

    let secondCompleted = 0
    const visit2 = startChittiCardClimber({
      measureGeometry: () => DESKTOP_GEOMETRY,
      onFrame: () => {},
      onComplete: () => {
        secondCompleted += 1
      },
      reducedMotion: false,
      requestFrame: raf.requestFrame,
      cancelFrame: raf.cancelFrame,
    })

    expect(visit2.started).toBe(true)
    raf.step(100)
    raf.step(100 + CHITTI_CLIMBER_TIMINGS_MS.total)
    expect(secondCompleted).toBe(1)
  })

  it('prevents duplicate simultaneous animations and respects prefers-reduced-motion', () => {
    const raf = createManualRafDriver()
    const first = startChittiCardClimber({
      measureGeometry: () => DESKTOP_GEOMETRY,
      onFrame: () => {},
      onComplete: () => {},
      reducedMotion: false,
      requestFrame: raf.requestFrame,
      cancelFrame: raf.cancelFrame,
    })
    const duplicate = startChittiCardClimber({
      measureGeometry: () => DESKTOP_GEOMETRY,
      onFrame: () => {},
      onComplete: () => {},
      reducedMotion: false,
      requestFrame: raf.requestFrame,
      cancelFrame: raf.cancelFrame,
    })

    expect(first.started).toBe(true)
    expect(duplicate.started).toBe(false)
    duplicate.cancel()
    expect(isChittiGreetingRunning()).toBe(true)

    first.cancel()
    expect(isChittiGreetingRunning()).toBe(false)

    const reduced = startChittiCardClimber({
      measureGeometry: () => DESKTOP_GEOMETRY,
      onFrame: () => {},
      onComplete: () => {},
      reducedMotion: true,
      requestFrame: raf.requestFrame,
      cancelFrame: raf.cancelFrame,
    })
    expect(reduced.started).toBe(false)
    expect(raf.pendingCount()).toBe(0)
  })
})
