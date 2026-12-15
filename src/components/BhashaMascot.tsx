import { cn } from '@/lib/utils'

export type MascotCharacter = 'chitthi' | 'bhasha' | 'pothi' | 'udaan'
export type MascotMood = 'idle' | 'wave' | 'thinking' | 'celebrate'

interface BhashaMascotProps {
  character: MascotCharacter
  mood?: MascotMood
  size?: number
  className?: string
  /** Provide an accessible label when the mascot conveys non-decorative meaning */
  label?: string
}

const DEFAULT_LABELS: Record<MascotCharacter, string> = {
  chitthi: 'Chitthi the Envelope mascot',
  bhasha: 'Bhasha the Multilingual Globe mascot',
  pothi: 'Pothi the Knowledge Book mascot',
  udaan: 'Udaan the Paper Plane mascot',
}

function SharedSparkles() {
  return (
    <g className="expr-sparkles">
      <g className="mc-sparkle-1" transform="translate(22 24)">
        <path
          d="M0-7L1.8-1.8L7 0L1.8 1.8L0 7L-1.8 1.8L-7 0L-1.8-1.8Z"
          fill="#c98a5b"
        />
      </g>
      <g className="mc-sparkle-2" transform="translate(100 26)">
        <path
          d="M0-5.5L1.4-1.4L5.5 0L1.4 1.4L0 5.5L-1.4 1.4L-5.5 0L-1.4-1.4Z"
          fill="#236e51"
        />
      </g>
      <circle cx="96" cy="44" r="2.6" fill="#c98a5b" opacity="0.85" />
    </g>
  )
}

function SharedThoughtDots() {
  return (
    <g className="expr-think-dots">
      <circle className="mc-dot-1" cx="94" cy="34" r="3" fill="#446c59" />
      <circle className="mc-dot-2" cx="103" cy="24" r="4.2" fill="#5e8a74" />
      <circle
        className="mc-dot-3"
        cx="112"
        cy="14"
        r="5.2"
        fill="#c5dccd"
        stroke="#446c59"
        strokeWidth="1.4"
      />
    </g>
  )
}

/**
 * Reusable original BhashaBridge character system:
 * - Chitthi (Envelope): Dashboard greetings & translation milestones
 * - Bhasha (Globe): Community Chatbot companion & AI thinking state
 * - Pothi (Book): Knowledge Base & History archives
 * - Udaan (Paper Plane): Community Updates & successful broadcast moments
 */
export function BhashaMascot({
  character,
  mood = 'idle',
  size = 64,
  className,
  label,
}: BhashaMascotProps) {
  const isDecorative = !label

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      fill="none"
      role={isDecorative ? undefined : 'img'}
      aria-hidden={isDecorative ? 'true' : undefined}
      aria-label={isDecorative ? undefined : label || DEFAULT_LABELS[character]}
      className={cn(
        'bb-mascot shrink-0 select-none',
        `mc-char-${character}`,
        `mc-mood-${mood}`,
        className,
      )}
    >
      {character === 'chitthi' && (
        <>
          <ellipse className="mc-shadow" cx="60" cy="107" rx="30" ry="6" fill="#143326" />
          <SharedSparkles />
          <SharedThoughtDots />
          <g className="mc-body">
            <rect x="44" y="90" width="9" height="12" rx="4.5" fill="#14533c" />
            <rect x="67" y="90" width="9" height="12" rx="4.5" fill="#14533c" />
            <path d="M23 64C16 67 14 74 19 79C23 82 28 79 29 74" fill="#236e51" />
            <g className="mc-hand-wave">
              <path d="M95 62C104 56 109 47 104 42C100 38 94 43 91 51" fill="#236e51" />
              <circle cx="104" cy="43" r="4.5" fill="#14533c" />
            </g>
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
            <path
              d="M26 42C26 37 30 34 38 34H82C90 34 94 37 94 42L64 60C61.5 61.6 58.5 61.6 56 60L26 42Z"
              fill="#d9eee0"
              stroke="#236e51"
              strokeWidth="2.4"
              strokeLinejoin="round"
            />
            <circle cx="60" cy="57" r="6.5" fill="#c98a5b" />
            <circle cx="58.5" cy="55.5" r="1.7" fill="#f7e2d0" opacity="0.8" />
            <ellipse cx="38" cy="75" rx="6" ry="3.6" fill="#dfbaa0" opacity="0.75" />
            <ellipse cx="82" cy="75" rx="6" ry="3.6" fill="#dfbaa0" opacity="0.75" />
            <g className="mc-eyes-open">
              <circle cx="46" cy="70" r="4.6" fill="#143326" />
              <circle cx="74" cy="70" r="4.6" fill="#143326" />
              <g className="mc-pupils">
                <circle cx="44.5" cy="68.3" r="1.7" fill="#ffffff" />
                <circle cx="72.5" cy="68.3" r="1.7" fill="#ffffff" />
              </g>
            </g>
            <g
              className="expr-happy-eyes"
              stroke="#143326"
              strokeWidth="2.6"
              strokeLinecap="round"
            >
              <path d="M41 71C42.5 66.5 49.5 66.5 51 71" />
              <path d="M69 71C70.5 66.5 77.5 66.5 79 71" />
            </g>
            <path
              className="expr-mouth-normal"
              d="M54.5 77.5C57 80.5 63 80.5 65.5 77.5"
              stroke="#143326"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
            <path
              className="expr-mouth-big"
              d="M52 76C54 83.5 66 83.5 68 76Z"
              fill="#143326"
            />
            <ellipse className="expr-mouth-o" cx="60" cy="79" rx="3.4" ry="4" fill="#143326" />
          </g>
        </>
      )}

      {character === 'bhasha' && (
        <>
          <ellipse className="mc-shadow" cx="60" cy="108" rx="28" ry="5.5" fill="#143326" />
          <SharedSparkles />
          <SharedThoughtDots />
          <g className="mc-body">
            <g className="mc-sprout">
              <path
                d="M60 28C60 21 63 15 69 12"
                stroke="#14533c"
                strokeWidth="2.6"
                strokeLinecap="round"
              />
              <path d="M60 22C52 21 47 16 49 11C55 11 60 15 60 22Z" fill="#236e51" />
              <path d="M63 18C70 12 77 12 78 18C73 21 67 21 63 18Z" fill="#446c59" />
            </g>
            <ellipse cx="48" cy="96" rx="7" ry="4.5" fill="#14533c" />
            <ellipse cx="72" cy="96" rx="7" ry="4.5" fill="#14533c" />
            <circle cx="24" cy="68" r="6" fill="#14533c" />
            <g className="mc-hand-wave">
              <path d="M92 64C100 58 106 50 102 45C98 41 92 46 89 54" fill="#14533c" />
              <circle cx="102" cy="46" r="4.8" fill="#14533c" />
            </g>
            <circle
              cx="60"
              cy="62"
              r="34"
              fill="#5e8a74"
              stroke="#14533c"
              strokeWidth="2.6"
            />
            <path
              d="M35 45C42 41 49 44 48 51C47 57 38 60 32 56C29 53 30 48 35 45Z"
              fill="#e6f4ea"
              opacity="0.72"
            />
            <path
              d="M74 40C82 42 89 49 87 57C85 63 77 62 74 56C72 51 70 43 74 40Z"
              fill="#e6f4ea"
              opacity="0.72"
            />
            <path
              d="M48 82C56 79 67 80 73 86C66 93 52 93 45 88C44 85 45 83 48 82Z"
              fill="#e6f4ea"
              opacity="0.55"
            />
            <path
              d="M30 74C38 89 60 95 79 86C65 96 42 94 30 74Z"
              fill="#14533c"
              opacity="0.22"
            />
            <ellipse cx="40" cy="67" rx="5.5" ry="3.3" fill="#dfbaa0" opacity="0.8" />
            <ellipse cx="80" cy="67" rx="5.5" ry="3.3" fill="#dfbaa0" opacity="0.8" />
            <circle
              cx="48"
              cy="60"
              r="8.2"
              fill="#faf6ee"
              fillOpacity="0.32"
              stroke="#faf6ee"
              strokeWidth="2.1"
            />
            <circle
              cx="72"
              cy="60"
              r="8.2"
              fill="#faf6ee"
              fillOpacity="0.32"
              stroke="#faf6ee"
              strokeWidth="2.1"
            />
            <path d="M56.2 60H63.8" stroke="#faf6ee" strokeWidth="2.1" strokeLinecap="round" />
            <g className="mc-eyes-open">
              <circle cx="48" cy="60" r="4.1" fill="#143326" />
              <circle cx="72" cy="60" r="4.1" fill="#143326" />
              <g className="mc-pupils">
                <circle cx="46.6" cy="58.6" r="1.5" fill="#ffffff" />
                <circle cx="70.6" cy="58.6" r="1.5" fill="#ffffff" />
              </g>
            </g>
            <g
              className="expr-happy-eyes"
              stroke="#143326"
              strokeWidth="2.5"
              strokeLinecap="round"
            >
              <path d="M43.5 61C45 57 51 57 52.5 61" />
              <path d="M67.5 61C69 57 75 57 76.5 61" />
            </g>
            <path
              className="expr-mouth-normal"
              d="M55 71.5C57.5 74.5 62.5 74.5 65 71.5"
              stroke="#143326"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
            <path
              className="expr-mouth-big"
              d="M53 70C55 77 65 77 67 70Z"
              fill="#143326"
            />
            <ellipse className="expr-mouth-o" cx="60" cy="72.5" rx="3.2" ry="3.8" fill="#143326" />
          </g>
        </>
      )}

      {character === 'pothi' && (
        <>
          <ellipse className="mc-shadow" cx="60" cy="108" rx="28" ry="5.5" fill="#143326" />
          <SharedSparkles />
          <SharedThoughtDots />
          <g className="mc-body">
            <g className="mc-sprout">
              <path d="M64 90V104L70 99.5L76 104V90H64Z" fill="#c98a5b" />
            </g>
            <rect x="42" y="92" width="9" height="10" rx="4.5" fill="#143326" />
            <rect x="56" y="92" width="9" height="10" rx="4.5" fill="#143326" />
            <path d="M27 62C20 65 19 72 24 75C27 77 31 74 32 70" fill="#14533c" />
            <g className="mc-hand-wave">
              <path d="M90 60C98 55 103 47 99 42C95 38 89 44 87 51" fill="#14533c" />
              <circle cx="99" cy="43" r="4.5" fill="#143326" />
            </g>
            <rect x="30" y="25" width="60" height="70" rx="13" fill="#14533c" />
            <rect
              x="36"
              y="29"
              width="54"
              height="62"
              rx="10"
              fill="#faf6ee"
              stroke="#14533c"
              strokeWidth="2.2"
            />
            <rect
              x="28"
              y="25"
              width="56"
              height="68"
              rx="12"
              fill="#1a5f45"
              stroke="#143326"
              strokeWidth="2.5"
            />
            <rect x="34" y="27" width="6" height="64" rx="3" fill="#14533c" opacity="0.65" />
            <rect x="43" y="39" width="35" height="38" rx="10" fill="#faf6ee" />
            <ellipse cx="49.5" cy="63" rx="4.2" ry="2.6" fill="#dfbaa0" opacity="0.8" />
            <ellipse cx="71.5" cy="63" rx="4.2" ry="2.6" fill="#dfbaa0" opacity="0.8" />
            <g className="mc-eyes-open">
              <circle cx="53" cy="57" r="3.8" fill="#143326" />
              <circle cx="68" cy="57" r="3.8" fill="#143326" />
              <g className="mc-pupils">
                <circle cx="51.8" cy="55.6" r="1.4" fill="#ffffff" />
                <circle cx="66.8" cy="55.6" r="1.4" fill="#ffffff" />
              </g>
            </g>
            <g
              className="expr-happy-eyes"
              stroke="#143326"
              strokeWidth="2.4"
              strokeLinecap="round"
            >
              <path d="M49 58C50.5 54 55.5 54 57 58" />
              <path d="M64 58C65.5 54 70.5 54 72 58" />
            </g>
            <path
              className="expr-mouth-normal"
              d="M56.5 66C58.5 68.5 62.5 68.5 64.5 66"
              stroke="#143326"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
            <path
              className="expr-mouth-big"
              d="M55 65C56.8 71 64.2 71 66 65Z"
              fill="#143326"
            />
            <ellipse className="expr-mouth-o" cx="60.5" cy="67" rx="2.8" ry="3.4" fill="#143326" />
            <path d="M47 84H74" stroke="#8eb8a1" strokeWidth="2.4" strokeLinecap="round" />
          </g>
        </>
      )}

      {character === 'udaan' && (
        <>
          <ellipse className="mc-shadow" cx="58" cy="104" rx="26" ry="5" fill="#143326" />
          <SharedSparkles />
          <SharedThoughtDots />
          <g className="mc-body">
            <path
              d="M12 84C20 82 24 76 30 74"
              stroke="#8eb8a1"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeDasharray="4 4"
            />
            <path
              d="M20 62C17 60 18 55 22 53L94 28C99 26 104 31 101 36L77 88C75 92 70 92 67 89L54 76L20 62Z"
              fill="#faf6ee"
              stroke="#14533c"
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
            <path
              d="M98 31L54 76L48 63L98 31Z"
              fill="#c5dccd"
              stroke="#14533c"
              strokeWidth="2"
              strokeLinejoin="round"
            />
            <path
              d="M54 76L48 63L42 82C42 84 44 85 46 84L54 76Z"
              fill="#5e8a74"
              stroke="#14533c"
              strokeWidth="2"
              strokeLinejoin="round"
            />
            <g className="mc-hand-wave">
              <path d="M88 56C96 54 103 48 100 44C97 41 91 45 87 50" fill="#236e51" />
            </g>
            <ellipse cx="52" cy="54" rx="4.5" ry="2.6" fill="#dfbaa0" opacity="0.8" />
            <ellipse cx="75" cy="60" rx="4.5" ry="2.6" fill="#dfbaa0" opacity="0.8" />
            <g className="mc-eyes-open">
              <circle cx="58" cy="49" r="3.9" fill="#143326" />
              <circle cx="74" cy="53.5" r="3.9" fill="#143326" />
              <g className="mc-pupils">
                <circle cx="56.8" cy="47.7" r="1.4" fill="#ffffff" />
                <circle cx="72.8" cy="52.2" r="1.4" fill="#ffffff" />
              </g>
            </g>
            <g
              className="expr-happy-eyes"
              stroke="#143326"
              strokeWidth="2.4"
              strokeLinecap="round"
            >
              <path d="M54 50C56 46 61 47 62 51" />
              <path d="M70 54.5C72 50.5 77 51.5 78 55.5" />
            </g>
            <path
              className="expr-mouth-normal"
              d="M61 58.5C63.5 61.5 67.5 62.5 70 60"
              stroke="#143326"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
            <path
              className="expr-mouth-big"
              d="M60 57.5C61 64 68.5 65.5 71 60Z"
              fill="#143326"
            />
            <ellipse className="expr-mouth-o" cx="65.5" cy="60.5" rx="2.9" ry="3.4" fill="#143326" />
          </g>
        </>
      )}
    </svg>
  )
}
