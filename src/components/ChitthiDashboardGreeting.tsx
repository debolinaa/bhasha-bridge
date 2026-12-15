import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import {
  prefersReducedMotion,
  startChittiCardClimber,
  type ChittiPose,
} from '@/lib/chitthiWalkby'

function getResponsiveChittiSize(): number {
  if (typeof window === 'undefined') return 108
  return window.innerWidth < 640 ? 88 : 108
}

/**
 * Approved Dashboard-only Card Climber greeting for Chitti:
 * - Portaled to document.body and isolated to the Dashboard viewport area
 *   (below the 52px topbar and strictly right of the 244px desktop sidebar).
 * - Climbs up the actual Metrics card (`[data-chitti-anchor="metrics-card"]`)
 *   with its back facing the viewer and alternating gripping hands/legs.
 * - Turns around smoothly on the card's top border, stands securely with feet
 *   pixel-flush on the card, makes eye contact & blinks, waves, lowers its hand,
 *   turns toward the exit direction, and walks horizontally all the way past the
 *   right edge (no fade-out shortcut) before unmounting.
 * - Tracks the target card via getBoundingClientRect() + passive scroll, resize,
 *   and ResizeObserver invalidation so Chitti stays locked to the card during scroll.
 */
export function ChitthiDashboardGreeting() {
  const stageRef = useRef<HTMLDivElement | null>(null)
  const moverRef = useRef<HTMLDivElement | null>(null)
  const poseRef = useRef<HTMLDivElement | null>(null)
  const turnWrapRef = useRef<SVGGElement | null>(null)

  const [size, setSize] = useState<number>(() => getResponsiveChittiSize())
  const sizeRef = useRef<number>(size)
  const [visible, setVisible] = useState<boolean>(() => !prefersReducedMotion())

  useEffect(() => {
    if (prefersReducedMotion()) return

    let lastPose: ChittiPose | '' = ''
    let lastScaleX = 1

    const controller = startChittiCardClimber({
      measureGeometry: () => {
        const stageEl = stageRef.current
        const sRect = stageEl?.getBoundingClientRect()
        const stageW =
          sRect?.width ||
          Math.max(360, window.innerWidth - (window.innerWidth >= 1024 ? 244 : 0))
        const stageH = sRect?.height || Math.max(420, window.innerHeight - 52)

        const metricsEl = document.querySelector<HTMLElement>(
          '[data-chitti-anchor="metrics-card"]',
        )
        const mRect = metricsEl?.getBoundingClientRect()

        const cardLeft =
          mRect && sRect ? mRect.left - sRect.left : Math.max(16, stageW * 0.06)
        const cardTop =
          mRect && sRect ? mRect.top - sRect.top : Math.round(stageH * 0.36)
        const cardBottom =
          mRect && sRect ? mRect.bottom - sRect.top : cardTop + 116
        const cardWidth = mRect ? mRect.width : Math.max(280, stageW - 48)

        return {
          stageW,
          stageH,
          cardLeft,
          cardTop,
          cardBottom,
          cardWidth,
          size: sizeRef.current,
        }
      },
      onFrame: (frame) => {
        const mover = moverRef.current
        const poseBox = poseRef.current
        const turnWrap = turnWrapRef.current
        if (!mover || !poseBox) return

        mover.style.transform = `translate3d(${frame.x.toFixed(1)}px, ${frame.y.toFixed(1)}px, 0)`
        mover.style.visibility = frame.visible ? 'visible' : 'hidden'

        if (turnWrap && frame.scaleX !== lastScaleX) {
          turnWrap.style.transform =
            frame.scaleX === 1 ? '' : `scaleX(${frame.scaleX.toFixed(3)})`
          lastScaleX = frame.scaleX
        }

        if (frame.pose !== lastPose) {
          poseBox.className = `ch-pose-${frame.pose}`
          lastPose = frame.pose
        }
      },
      onComplete: () => {
        setVisible(false)
      },
    })

    if (!controller.started) {
      const hideId = window.setTimeout(() => setVisible(false), 0)
      return () => window.clearTimeout(hideId)
    }

    const handleScroll = () => {
      controller.markGeometryDirty()
    }

    const handleResize = () => {
      const nextSize = getResponsiveChittiSize()
      if (nextSize !== sizeRef.current) {
        sizeRef.current = nextSize
        setSize(nextSize)
      }
      controller.markGeometryDirty()
    }

    window.addEventListener('scroll', handleScroll, {
      passive: true,
      capture: true,
    })
    window.addEventListener('resize', handleResize, { passive: true })

    let resizeObserver: ResizeObserver | null = null
    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(() => {
        controller.markGeometryDirty()
      })
      const metricsEl = document.querySelector<HTMLElement>(
        '[data-chitti-anchor="metrics-card"]',
      )
      if (metricsEl) resizeObserver.observe(metricsEl)
      if (stageRef.current) resizeObserver.observe(stageRef.current)
    }

    return () => {
      window.removeEventListener('scroll', handleScroll, { capture: true })
      window.removeEventListener('resize', handleResize)
      resizeObserver?.disconnect()
      controller.cancel()
    }
  }, [])

  if (!visible || typeof document === 'undefined') return null

  return createPortal(
    <div
      ref={stageRef}
      aria-hidden="true"
      className="pointer-events-none fixed top-[52px] bottom-0 left-0 right-0 z-20 overflow-hidden select-none lg:left-[244px]"
      style={{ contain: 'layout style paint' }}
    >
      <div
        ref={moverRef}
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: size,
          height: size,
          transform: 'translate3d(-9999px, 9999px, 0)',
          visibility: 'hidden',
          willChange: 'transform',
        }}
      >
        <div
          ref={poseRef}
          className="ch-pose-climb-back"
          style={{ width: size, height: size }}
        >
          <svg
            width={size}
            height={size}
            viewBox="0 0 120 120"
            fill="none"
            className="ch-svg overflow-visible"
            aria-hidden="true"
          >
            {/* Card-ledge contact shadow aligned flush with shoes bottom (y = 104) */}
            <ellipse
              className="ch-shadow"
              cx="60"
              cy="104"
              rx="26"
              ry="4.5"
              fill="#143326"
            />

            <g ref={turnWrapRef} className="ch-turn-wrap">
              <g className="ch-body">
                {/* Articulated Legs (shoes rest cleanly at y = 104) */}
                <g className="ch-leg-l">
                  <rect
                    x="44"
                    y="88"
                    width="9.5"
                    height="16"
                    rx="4.75"
                    fill="#14533c"
                  />
                </g>
                <g className="ch-leg-r">
                  <rect
                    x="66.5"
                    y="88"
                    width="9.5"
                    height="16"
                    rx="4.75"
                    fill="#14533c"
                  />
                </g>

                {/* Front-view arms (lowered & tucked behind shoulder sockets; right arm waves) */}
                <g className="ch-front-arms">
                  <g className="ch-arm-l">
                    <path
                      d="M27 65L16.5 76"
                      stroke="#236e51"
                      strokeWidth="8.5"
                      strokeLinecap="round"
                    />
                    <circle cx="15.5" cy="77" r="4.6" fill="#14533c" />
                  </g>
                  <g className="ch-arm-r">
                    <path
                      d="M93 65L103.5 76"
                      stroke="#236e51"
                      strokeWidth="8.5"
                      strokeLinecap="round"
                    />
                    <circle cx="104.5" cy="77" r="4.6" fill="#14533c" />
                  </g>
                </g>

                {/* Climbing grip arms (shown while back-facing — gripping the card edge) */}
                <g className="ch-climb-arms">
                  <g className="ch-climb-arm-l">
                    <path
                      d="M28 54L18 39"
                      stroke="#236e51"
                      strokeWidth="8.5"
                      strokeLinecap="round"
                    />
                    <circle cx="17.5" cy="37.5" r="5" fill="#14533c" />
                  </g>
                  <g className="ch-climb-arm-r">
                    <path
                      d="M92 54L102 39"
                      stroke="#236e51"
                      strokeWidth="8.5"
                      strokeLinecap="round"
                    />
                    <circle cx="102.5" cy="37.5" r="5" fill="#14533c" />
                  </g>
                </g>

                {/* Front-view envelope & expressive face */}
                <g className="ch-layer-front">
                  {/* Subtle 2D side depth when walking right */}
                  <rect
                    className="ch-side-depth"
                    x="17.5"
                    y="36"
                    width="14"
                    height="56"
                    rx="9"
                    fill="#d9d1c2"
                    stroke="#236e51"
                    strokeWidth="2"
                  />

                  {/* Approved Pillowy Cream Envelope Body */}
                  <rect
                    x="22"
                    y="34"
                    width="76"
                    height="60"
                    rx="18"
                    fill="#faf6ee"
                    stroke="#236e51"
                    strokeWidth="2.6"
                  />
                  <path
                    d="M24 78C24 86 30 92 40 92H80C90 92 96 86 96 78V81C96 89 90 94 80 94H40C30 94 24 89 24 81V78Z"
                    fill="#e6ded0"
                  />

                  {/* Sage Top Flap & Clay Wax Seal */}
                  <g className="ch-flap">
                    <path
                      d="M26 42C26 37 30 34 38 34H82C90 34 94 37 94 42L64 60C61.5 61.6 58.5 61.6 56 60L26 42Z"
                      fill="#d9eee0"
                      stroke="#236e51"
                      strokeWidth="2.4"
                      strokeLinejoin="round"
                    />
                    <circle cx="60" cy="57" r="6.5" fill="#c98a5b" />
                    <circle
                      cx="58.5"
                      cy="55.5"
                      r="1.7"
                      fill="#f7e2d0"
                      opacity="0.8"
                    />
                  </g>

                  {/* Expressive Face Group */}
                  <g className="ch-face">
                    <ellipse
                      cx="38"
                      cy="75"
                      rx="6"
                      ry="3.6"
                      fill="#dfbaa0"
                      opacity="0.75"
                    />
                    <ellipse
                      cx="82"
                      cy="75"
                      rx="6"
                      ry="3.6"
                      fill="#dfbaa0"
                      opacity="0.75"
                    />

                    <g className="ch-eyes">
                      <circle cx="46" cy="70" r="4.6" fill="#143326" />
                      <circle cx="74" cy="70" r="4.6" fill="#143326" />
                      <g className="ch-pupils">
                        <circle cx="44.5" cy="68.3" r="1.7" fill="#ffffff" />
                        <circle cx="72.5" cy="68.3" r="1.7" fill="#ffffff" />
                      </g>
                    </g>

                    <path
                      className="ch-mouth-normal"
                      d="M54.5 77.5C57 80.5 63 80.5 65.5 77.5"
                      stroke="#143326"
                      strokeWidth="2.4"
                      strokeLinecap="round"
                    />
                    <path
                      className="ch-mouth-wave"
                      d="M52 76C54 83.5 66 83.5 68 76Z"
                      fill="#143326"
                    />
                  </g>
                </g>

                {/* Back-view envelope (visible while climbing the card) */}
                <g className="ch-layer-back">
                  <rect
                    x="22"
                    y="34"
                    width="76"
                    height="60"
                    rx="18"
                    fill="#f4efe5"
                    stroke="#236e51"
                    strokeWidth="2.6"
                  />
                  <path
                    d="M24 78C24 86 30 92 40 92H80C90 92 96 86 96 78V81C96 89 90 94 80 94H40C30 94 24 89 24 81V78Z"
                    fill="#e2d9c9"
                  />
                  <path
                    d="M28 87L51 66M92 87L69 66"
                    stroke="#c8bfb0"
                    strokeWidth="2"
                    strokeLinecap="round"
                    opacity="0.85"
                  />
                  <path
                    d="M34 40H86"
                    stroke="#d5cdbf"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    opacity="0.7"
                  />
                  <rect
                    x="70"
                    y="45"
                    width="16"
                    height="19"
                    rx="3"
                    fill="#d9eee0"
                    stroke="#236e51"
                    strokeWidth="1.8"
                  />
                  <circle cx="78" cy="54.5" r="3.6" fill="#c98a5b" opacity="0.88" />
                  <path
                    d="M35 52H58M35 59H53"
                    stroke="#b9b0a1"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    opacity="0.8"
                  />
                </g>
              </g>
            </g>
          </svg>
        </div>
      </div>
    </div>,
    document.body,
  )
}
