import { cn } from '@/lib/utils'

interface BrandLogoProps {
  compact?: boolean
  subtitle?: string
  className?: string
}

export function BrandLogo({
  compact = false,
  subtitle,
  className,
}: BrandLogoProps) {
  return (
    <div className={cn('flex items-center gap-2.5 min-w-0', className)}>
      <div
        className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[6px] bg-primary text-primary-foreground shadow-[0_1px_2px_rgba(16,50,39,0.22)]"
        aria-hidden="true"
      >
        <svg
          width="17"
          height="17"
          viewBox="0 0 32 32"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M5.5 22C8.1 14.8 11.9 11.2 16 11.2C20.1 11.2 23.9 14.8 26.5 22"
            stroke="#FAF9F6"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
          <path
            d="M4.5 22H27.5"
            stroke="#A5C8B8"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <circle cx="11" cy="10.2" r="2.2" fill="#A5C8B8" />
          <circle cx="21" cy="10.2" r="2.2" fill="#FAF9F6" />
        </svg>
      </div>
      {!compact && (
        <div className="min-w-0">
          <div className="truncate type-display text-[15.5px] font-semibold tracking-[-0.02em] text-foreground leading-tight">
            BhashaBridge
          </div>
          {subtitle && (
            <div className="truncate text-[11px] font-medium text-muted-foreground leading-tight mt-0.5">
              {subtitle}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
