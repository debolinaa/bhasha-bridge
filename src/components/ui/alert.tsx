import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'

const alertVariants = cva(
  'flex items-start gap-3 rounded-lg border px-4 py-3.5 text-sm leading-relaxed',
  {
    variants: {
      variant: {
        default: 'border-border bg-muted text-foreground',
        warning: 'border-warning-border bg-warning-bg text-warning-text',
        destructive:
          'border-destructive-border bg-destructive-bg text-destructive',
        success: 'border-success-border bg-success-bg text-success',
        info: 'border-teal/25 bg-teal-soft text-[#194740]',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  },
)

export interface AlertProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof alertVariants> {}

const Alert = React.forwardRef<HTMLDivElement, AlertProps>(
  ({ className, variant, role = 'status', ...props }, ref) => (
    <div
      ref={ref}
      role={role}
      className={cn(alertVariants({ variant }), className)}
      {...props}
    />
  ),
)
Alert.displayName = 'Alert'

export { Alert }
