import { useState } from 'react'
import type { KnowledgeEntry } from '@shared/assistantTypes'
import { AlertTriangle, Check, RefreshCw, Sparkles } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { isDemoEntryId } from '@/lib/demo/hopeFoundation'

export type DemoLoadMode = 'merge' | 'replace'

interface DemoControlBannerProps {
  entries: KnowledgeEntry[]
  onLoadDemo: (mode: DemoLoadMode) => void
  compact?: boolean
}

/**
 * Safe loader/resetter for the fictional Hope Foundation (Kolkata) demo.
 * Prevents duplicate demo entries and requires explicit user confirmation
 * before replacing user-created entries.
 */
export function DemoControlBanner({
  entries,
  onLoadDemo,
  compact = false,
}: DemoControlBannerProps) {
  const [confirming, setConfirming] = useState(false)
  const [feedback, setFeedback] = useState<string | null>(null)

  const demoEntriesCount = entries.filter((e) => isDemoEntryId(e.id)).length
  const customEntriesCount = entries.length - demoEntriesCount
  const demoLoaded = demoEntriesCount >= 5

  const triggerFeedback = (msg: string) => {
    setFeedback(msg)
    window.setTimeout(() => setFeedback(null), 3200)
  }

  const handlePrimaryClick = () => {
    if (customEntriesCount > 0) {
      setConfirming(true)
      return
    }
    onLoadDemo('replace')
    triggerFeedback(
      demoLoaded
        ? 'Hope Foundation demo data reset cleanly.'
        : 'Hope Foundation (Kolkata) demo loaded — 5 published programmes & 1 draft.',
    )
  }

  const handleConfirmMode = (mode: DemoLoadMode) => {
    onLoadDemo(mode)
    setConfirming(false)
    triggerFeedback(
      mode === 'merge'
        ? 'Hope Foundation demo entries added alongside your existing entries.'
        : 'Workspace reset to the Hope Foundation (Kolkata) demo.',
    )
  }

  return (
    <div className="rounded-lg border border-border bg-card px-4 py-3.5 space-y-3 shadow-[0_1px_3px_rgba(28,36,32,0.07),0_1px_2px_rgba(28,36,32,0.04)]">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0 space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="teal" className="text-[11px]">
              Fictional Demo Data
            </Badge>
            <span className="text-sm font-semibold text-foreground">
              Hope Foundation · Kolkata, West Bengal
            </span>
          </div>
          {!compact && (
            <p className="text-xs text-muted-foreground leading-relaxed">
              {demoLoaded
                ? '5 interconnected published programmes (Education, Healthcare, Women’s Skills, Emergency Relief, General Info) plus 1 internal Draft are active.'
                : 'Load a complete fictional Kolkata NGO dataset with 5 published programmes, FAQs, and 1 unpublished draft to explore both announcements and multilingual chat.'}
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {feedback && (
            <span className="inline-flex items-center gap-1 text-xs font-medium text-success">
              <Check className="h-3.5 w-3.5" />
              {feedback}
            </span>
          )}
          <Button
            type="button"
            variant={demoLoaded ? 'outline' : 'default'}
            size="sm"
            onClick={handlePrimaryClick}
          >
            {demoLoaded ? (
              <>
                <RefreshCw className="h-3.5 w-3.5" />
                Reset Demo Data
              </>
            ) : (
              <>
                <Sparkles className="h-3.5 w-3.5" />
                Load Hope Foundation Demo
              </>
            )}
          </Button>
        </div>
      </div>

      {confirming && (
        <div
          role="alert"
          className="rounded-md border border-warning-border bg-warning-bg p-3.5 space-y-2.5 text-xs text-warning-text"
        >
          <div className="flex items-start gap-2">
            <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              You have{' '}
              <strong>
                {customEntriesCount} custom{' '}
                {customEntriesCount === 1 ? 'entry' : 'entries'}
              </strong>{' '}
              in your Knowledge Base. Choose whether to keep your custom entries
              or replace everything with the Hope Foundation demo.
            </p>
          </div>
          <div className="flex flex-wrap gap-2 pl-6">
            <Button
              type="button"
              size="sm"
              className="h-8 text-xs"
              onClick={() => handleConfirmMode('merge')}
            >
              Keep My Entries &amp; Add Demo
            </Button>
            <Button
              type="button"
              variant="destructiveOutline"
              size="sm"
              className="h-8 text-xs"
              onClick={() => handleConfirmMode('replace')}
            >
              Replace All with Demo
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="h-8 text-xs"
              onClick={() => setConfirming(false)}
            >
              Cancel
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
