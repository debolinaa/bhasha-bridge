import { cn } from '@/lib/utils'

interface BrandLogoProps {
  compact?: boolean
  className?: string
}

export function BrandLogo({ compact = false, className }: BrandLogoProps) {
  return (
    <div className={cn('flex items-center gap-3', className)}>
      <div
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-2xs"
        aria-hidden="true"
      >
        <svg
          width="22"
          height="22"
          viewBox="0 0 32 32"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M5.5 22C8.1 14.8 11.9 11.2 16 11.2C20.1 11.2 23.9 14.8 26.5 22"
            stroke="#F8F6F1"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
          <path
            d="M4.5 22H27.5"
            stroke="#9ED2C0"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <circle cx="11" cy="10.2" r="2.2" fill="#9ED2C0" />
          <circle cx="21" cy="10.2" r="2.2" fill="#F8F6F1" />
        </svg>
      </div>
      {!compact && (
        <div className="min-w-0">
          <div className="text-[16px] font-bold tracking-[-0.02em] text-foreground leading-tight">
            BhashaBridge
          </div>
          <div className="text-[11.5px] font-medium text-muted-foreground leading-tight mt-0.5">
            Community Messaging
          </div>
        </div>
      )}
    </div>
  )
}
