import { AlertTriangle, CheckCircle2, ShieldAlert } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { FactualCheckSummary } from '@/types/announcement'

interface FactualChecksBannerProps {
  summary: FactualCheckSummary
}

export function FactualChecksBanner({ summary }: FactualChecksBannerProps) {
  const { checkedCount, findings } = summary
  const hasError = findings.some((f) => f.severity === 'error')

  if (findings.length === 0) {
    return (
      <div
        role="status"
        className="flex items-center gap-2 rounded-[6px] border border-success-border bg-success-bg px-3 py-2 text-[12px] text-success"
      >
        <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
        <span>
          <strong className="font-semibold">Factual check passed</strong>
          {' — '}
          {checkedCount > 1
            ? `all ${checkedCount} detected details (dates, times, contacts, amounts) matched.`
            : 'ready for final review.'}
        </span>
      </div>
    )
  }

  return (
    <div
      role={hasError ? 'alert' : 'status'}
      className={cn(
        'rounded-[6px] border px-3 py-2.5 text-[12px] space-y-1.5',
        hasError
          ? 'border-destructive-border bg-destructive-bg text-destructive'
          : 'border-warning-border bg-warning-bg text-warning-text',
      )}
    >
      <div className="flex items-center gap-2 font-semibold">
        {hasError ? (
          <ShieldAlert className="h-3.5 w-3.5 shrink-0" />
        ) : (
          <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
        )}
        <span>
          {hasError
            ? 'Action needed before sharing:'
            : `Double-check ${findings.length} ${
                findings.length === 1 ? 'detail' : 'details'
              } against the original:`}
        </span>
      </div>
      <ul className="space-y-1 pl-5 list-disc">
        {findings.map((finding, index) => (
          <li key={`${finding.checkId}-${finding.expected ?? index}`}>
            {finding.message}
          </li>
        ))}
      </ul>
    </div>
  )
}
