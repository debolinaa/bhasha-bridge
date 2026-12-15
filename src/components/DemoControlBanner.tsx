import { useState } from 'react'
import type { KnowledgeEntry } from '@shared/assistantTypes'
import { AlertTriangle, Check, RefreshCw, Sparkles } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { isDemoEntryId } from '@/lib/demo/hopeFoundation'

export type DemoLoadMode = 'merge' | 'replace'

interface DemoControlBannerProps {
  entries: KnowledgeEntry[]
  onLoadDemo: (mode: DemoLoadMode) => void
  compact?: boolean
}

/**
 * Quiet, editorial control strip for loading or resetting the fictional
 * Hope Foundation (Kolkata) demo without overwriting custom user entries.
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
        ? 'Demo dataset reset.'
        : 'Hope Foundation demo loaded (5 programmes, 1 draft).',
    )
  }

  const handleConfirmMode = (mode: DemoLoadMode) => {
    onLoadDemo(mode)
    setConfirming(false)
    triggerFeedback(
      mode === 'merge'
        ? 'Demo entries added alongside your custom entries.'
        : 'Workspace reset to the Hope Foundation demo.',
    )
  }

  return (
    <div className="rounded-[10px] border border-sage-border bg-primary-soft/80 px-3.5 py-2.5 space-y-2.5">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2 min-w-0 text-[12.5px]">
          <span className="inline-flex items-center gap-1.5 font-medium text-primary shrink-0">
            <span className="h-1.5 w-1.5 rounded-full bg-primary" />
            Demo Workspace
          </span>
          <span className="text-subtle-foreground hidden sm:inline">·</span>
          <span className="text-muted-foreground truncate">
            {compact
              ? 'Hope Foundation (Kolkata) — fictional sample data'
              : demoLoaded
                ? 'Hope Foundation (Kolkata) — 5 published programmes, 86 FAQs, and 1 internal draft active.'
                : 'Load fictional Hope Foundation (Kolkata) data to explore announcements and multilingual chat.'}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {feedback && (
            <span className="inline-flex items-center gap-1 text-[12px] font-medium text-success">
              <Check className="h-3.5 w-3.5" />
              {feedback}
            </span>
          )}
          <Button
            type="button"
            variant={demoLoaded ? 'outline' : 'default'}
            size="sm"
            className="h-7 px-2.5 text-[12px]"
            onClick={handlePrimaryClick}
          >
            {demoLoaded ? (
              <>
                <RefreshCw className="h-3 w-3" />
                Reset Demo
              </>
            ) : (
              <>
                <Sparkles className="h-3 w-3" />
                Load Demo
              </>
            )}
          </Button>
        </div>
      </div>

      {confirming && (
        <div
          role="alert"
          className="rounded-[6px] border border-warning-border bg-warning-bg px-3 py-2.5 space-y-2 text-[12.5px] text-warning-text"
        >
          <div className="flex items-start gap-2">
            <AlertTriangle className="h-3.5 w-3.5 shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              You have{' '}
              <strong>
                {customEntriesCount} custom{' '}
                {customEntriesCount === 1 ? 'entry' : 'entries'}
              </strong>{' '}
              in your Knowledge Base. Keep your custom entries or replace
              everything with the Hope Foundation demo?
            </p>
          </div>
          <div className="flex flex-wrap gap-2 pl-5">
            <Button
              type="button"
              size="sm"
              className="h-7 text-[12px]"
              onClick={() => handleConfirmMode('merge')}
            >
              Keep Mine &amp; Add Demo
            </Button>
            <Button
              type="button"
              variant="destructiveOutline"
              size="sm"
              className="h-7 text-[12px]"
              onClick={() => handleConfirmMode('replace')}
            >
              Replace All
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="h-7 text-[12px]"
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
