import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'

const alertVariants = cva(
  'flex items-start gap-2.5 rounded-[10px] border px-3.5 py-2.5 text-[13px] leading-relaxed',
  {
    variants: {
      variant: {
        default: 'border-border bg-surface-subtle text-foreground',
        warning: 'border-warning-border bg-warning-bg text-warning-text',
        destructive:
          'border-destructive-border bg-destructive-bg text-destructive',
        success: 'border-success-border bg-success-bg text-success',
        info: 'border-sage-border bg-sage-soft text-[#1f3b31]',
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
