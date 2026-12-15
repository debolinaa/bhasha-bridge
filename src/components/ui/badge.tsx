import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'

const badgeVariants = cva(
  'inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11.5px] font-medium leading-4 tracking-[-0.005em] transition-colors',
  {
    variants: {
      variant: {
        default: 'border-sage-border bg-sage-soft text-primary',
        secondary: 'border-border bg-surface-subtle text-muted-foreground',
        teal: 'border-sage-border bg-teal-soft text-teal',
        warning: 'border-warning-border bg-warning-bg text-warning-text',
        success: 'border-success-border bg-success-bg text-success',
        outline: 'border-border bg-card text-muted-foreground',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  },
)

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <span className={cn(badgeVariants({ variant }), className)} {...props} />
  )
}

export { Badge }
