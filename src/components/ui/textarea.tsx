import * as React from 'react'
import { cn } from '@/lib/utils'

const Textarea = React.forwardRef<
  HTMLTextAreaElement,
  React.TextareaHTMLAttributes<HTMLTextAreaElement>
>(({ className, ...props }, ref) => {
  return (
    <textarea
      className={cn(
        'flex min-h-[112px] w-full rounded-[8px] border border-input bg-card px-3.5 py-2.5 text-[13.5px] leading-relaxed text-foreground shadow-[0_1px_1px_rgba(20,30,24,0.02)] transition-colors duration-150 placeholder:text-subtle-foreground focus:border-primary focus:outline-none focus:ring-[3px] focus:ring-primary/14 disabled:cursor-not-allowed disabled:opacity-50',
        className,
      )}
      ref={ref}
      {...props}
    />
  )
})
Textarea.displayName = 'Textarea'

export { Textarea }
