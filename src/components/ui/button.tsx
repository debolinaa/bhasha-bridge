import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-[8px] text-[13px] font-medium tracking-[-0.005em] transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-45 [&_svg]:pointer-events-none [&_svg]:size-3.5 [&_svg]:shrink-0',
  {
    variants: {
      variant: {
        default:
          'bg-forest-800 text-primary-foreground shadow-[0_1px_2px_rgba(13,58,41,0.2)] hover:bg-forest-900',
        secondary:
          'bg-neutral-300/80 text-secondary-foreground border border-border hover:bg-neutral-300',
        outline:
          'border border-input bg-card text-foreground shadow-[0_1px_1px_rgba(20,30,24,0.03)] hover:bg-neutral-100 hover:border-neutral-500',
        ghost:
          'text-muted-foreground hover:bg-neutral-300/65 hover:text-foreground',
        destructive:
          'bg-destructive text-destructive-foreground shadow-[0_1px_2px_rgba(192,57,43,0.2)] hover:bg-[#a63125]',
        destructiveOutline:
          'border border-destructive-border bg-destructive-bg text-destructive hover:bg-[#fae4e2]',
      },
      size: {
        default: 'h-9 px-3.5',
        sm: 'h-8 px-2.5 text-[12.5px]',
        lg: 'h-10 px-4 text-[13.5px]',
        icon: 'h-8 w-8',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  },
)

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, type = 'button', ...props }, ref) => {
    return (
      <button
        type={type}
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    )
  },
)
Button.displayName = 'Button'

export { Button }
