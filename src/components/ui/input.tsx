import * as React from 'react'
import { cn } from '@/lib/utils'

const Input = React.forwardRef<
  HTMLInputElement,
  React.InputHTMLAttributes<HTMLInputElement>
>(({ className, type = 'text', ...props }, ref) => {
  return (
    <input
      type={type}
      className={cn(
        'flex h-9 w-full rounded-[8px] border border-input bg-card px-3 py-1.5 text-[13.5px] text-foreground shadow-[0_1px_1px_rgba(20,30,24,0.02)] transition-colors duration-150 placeholder:text-subtle-foreground focus:border-primary focus:outline-none focus:ring-[3px] focus:ring-primary/14 disabled:cursor-not-allowed disabled:opacity-50',
        className,
      )}
      ref={ref}
      {...props}
    />
  )
})
Input.displayName = 'Input'

export { Input }
