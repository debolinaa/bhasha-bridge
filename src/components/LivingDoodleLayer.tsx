import { cn } from '@/lib/utils'

interface LivingDoodleLayerProps {
  /** Subtle stroke opacity tuning for portal background vs chatbot wallpaper */
  variant?: 'portal' | 'chat'
  className?: string
}

/**
 * Sparse ambient hand-drawn SVG layer placed behind cards and messages.
 * Preserves the existing static doodle wallpaper untouched while adding
 * a handful of slow, understated animated accents (a gently drifting paper
 * plane, a subtly opening envelope, occasional tiny sparkles, and a swaying leaf).
 *
 * Strictly aria-hidden, pointer-events-none, and disabled under prefers-reduced-motion.
 */
export function LivingDoodleLayer({
  variant = 'portal',
  className,
}: LivingDoodleLayerProps) {
  const strokeOpacity = variant === 'chat' ? 0.12 : 0.095

  return (
    <div
      aria-hidden="true"
      className={cn(
        'pointer-events-none select-none overflow-hidden',
        variant === 'portal'
          ? 'fixed inset-0 lg:left-[244px] top-[52px] z-0'
          : 'absolute inset-0 z-0',
        className,
      )}
    >
      {/* 1. Gently drifting paper plane (upper-right outer margin) */}
      <svg
        width="44"
        height="44"
        viewBox="-20 -20 40 40"
        fill="none"
        stroke="#7e6f61"
        strokeOpacity={strokeOpacity}
        strokeWidth="1.22"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="bb-doodle-plane absolute right-5 top-8 sm:right-8 sm:top-10"
      >
        <path d="M-12 0l24-9-7 19-5-6-12-4zm24-9L-1 4" />
      </svg>

      {/* 2. Subtly opening envelope (lower-left outer margin) */}
      <svg
        width="42"
        height="42"
        viewBox="-18 -18 36 36"
        fill="none"
        stroke="#7e6f61"
        strokeOpacity={strokeOpacity}
        strokeWidth="1.22"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="absolute left-4 bottom-12 sm:left-7 sm:bottom-14"
      >
        <rect x="-12" y="-7" width="24" height="16" rx="2.8" />
        <path className="bb-doodle-flap" d="M-11 -5.5L0 3L11 -5.5" />
      </svg>

      {/* 3. Occasional tiny sparkle A (upper-left margin) */}
      <svg
        width="22"
        height="22"
        viewBox="-10 -10 20 20"
        fill="none"
        stroke="#7e6f61"
        strokeOpacity={strokeOpacity + 0.025}
        strokeWidth="1.22"
        strokeLinecap="round"
        className="bb-doodle-sparkle-a absolute left-6 top-16 sm:left-10 sm:top-20"
      >
        <path d="M0 -6V6M-6 0H6" />
      </svg>

      {/* 4. Occasional tiny sparkle B (mid-right margin) */}
      <svg
        width="20"
        height="20"
        viewBox="-10 -10 20 20"
        fill="none"
        stroke="#7e6f61"
        strokeOpacity={strokeOpacity + 0.02}
        strokeWidth="1.22"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="bb-doodle-sparkle-b absolute right-8 top-1/2"
      >
        <path d="M0 -5l1.5 3.5 3.5 1.5-3.5 1.5L0 5l-1.5-3.5L-5 0l3.5-1.5L0 -5z" />
      </svg>

      {/* 5. Gently swaying botanical leaf (lower-right outer margin) */}
      <svg
        width="38"
        height="38"
        viewBox="-16 -16 32 32"
        fill="none"
        stroke="#7e6f61"
        strokeOpacity={strokeOpacity}
        strokeWidth="1.22"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="bb-doodle-leaf absolute right-5 bottom-10 sm:right-9 sm:bottom-12"
      >
        <path d="M-9 8c2-9 8-14.5 18.5-12.5-1 9-7.5 14.5-18.5 12.5zm0 0l9-7.5" />
      </svg>
    </div>
  )
}
