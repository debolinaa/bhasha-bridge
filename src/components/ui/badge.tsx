import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'

const badgeVariants = cva(
  'inline-flex items-center gap-1 rounded-md border px-2.5 py-0.5 text-xs font-semibold leading-5 transition-colors',
  {
    variants: {
      variant: {
        default: 'border-primary/20 bg-primary-soft text-primary',
        secondary: 'border-border bg-secondary text-secondary-foreground',
        teal: 'border-teal/20 bg-teal-soft text-teal',
        warning: 'border-warning-border bg-warning-bg text-warning-text',
        success: 'border-success-border bg-success-bg text-success',
        outline: 'border-border bg-card text-foreground',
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
