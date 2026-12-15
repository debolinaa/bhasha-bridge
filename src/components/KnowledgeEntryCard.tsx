import { useState } from 'react'
import type { KnowledgeEntry } from '@shared/assistantTypes'
import {
  Calendar,
  ChevronDown,
  ChevronUp,
  HelpCircle,
  MapPin,
  PenLine,
  Phone,
  Trash2,
  Users,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { formatShortDate } from '@/lib/share'
import { cn } from '@/lib/utils'

interface KnowledgeEntryCardProps {
  entry: KnowledgeEntry
  onEdit: (entry: KnowledgeEntry) => void
  onToggleStatus: (entryId: string) => void
  onDelete: (entryId: string) => void
}

export function KnowledgeEntryCard({
  entry,
  onEdit,
  onToggleStatus,
  onDelete,
}: KnowledgeEntryCardProps) {
  const [expanded, setExpanded] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const isPublished = entry.status === 'published'

  const hasDetails = Boolean(
    entry.eligibility ||
      entry.locationAndHours ||
      entry.importantDates ||
      entry.contactDetails ||
      entry.instructions ||
      entry.faqs.length > 0,
  )

  return (
    <div className="px-4 py-4 sm:px-5 space-y-3 transition-colors duration-150 hover:bg-sage-50/50">
      {/* Primary Directory Row */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
        <div className="min-w-0 flex-1 space-y-1.5">
          <div className="flex flex-wrap items-center gap-2 text-[12px]">
            <span className="inline-flex items-center gap-1.5 font-medium text-foreground">
              <span
                className={cn(
                  'h-2 w-2 rounded-full shrink-0',
                  isPublished ? 'bg-success' : 'bg-warning-text',
                )}
              />
              {isPublished ? 'Published' : 'Draft · Hidden'}
            </span>
            <span className="text-subtle-foreground">·</span>
            <span className="text-muted-foreground">{entry.category}</span>
            <span className="text-subtle-foreground">·</span>
            <span className="text-subtle-foreground">
              Updated {formatShortDate(entry.updatedAt)}
            </span>
          </div>

          <h3 className="text-[15px] font-semibold tracking-[-0.015em] text-foreground break-words">
            {entry.title}
          </h3>

          <p
            className={cn(
              'text-[13px] text-muted-foreground leading-relaxed whitespace-pre-wrap',
              !expanded && 'line-clamp-2',
            )}
          >
            {entry.description}
          </p>

          {/* Scannable Quick Summary Strip */}
          {hasDetails && (
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 pt-1 text-[12px] text-muted-foreground">
              {entry.faqs.length > 0 && (
                <button
                  type="button"
                  onClick={() => setExpanded((prev) => !prev)}
                  className="inline-flex items-center gap-1 font-medium text-primary hover:underline"
                >
                  <HelpCircle className="h-3.5 w-3.5" />
                  {entry.faqs.length} {entry.faqs.length === 1 ? 'FAQ' : 'FAQs'}
                </button>
              )}
              {entry.locationAndHours && (
                <span className="inline-flex items-center gap-1 max-w-xs truncate">
                  <MapPin className="h-3 w-3 shrink-0 text-subtle-foreground" />
                  <span className="truncate">{entry.locationAndHours}</span>
                </span>
              )}
              {entry.contactDetails && (
                <span className="inline-flex items-center gap-1 max-w-xs truncate">
                  <Phone className="h-3 w-3 shrink-0 text-subtle-foreground" />
                  <span className="truncate">{entry.contactDetails}</span>
                </span>
              )}
            </div>
          )}
        </div>

        {/* Right Controls */}
        <div className="flex flex-wrap items-center gap-1.5 shrink-0">
          {hasDetails && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              aria-expanded={expanded}
              onClick={() => setExpanded((prev) => !prev)}
            >
              {expanded ? (
                <>
                  <ChevronUp className="h-3.5 w-3.5" />
                  Hide details
                </>
              ) : (
                <>
                  <ChevronDown className="h-3.5 w-3.5" />
                  Details
                </>
              )}
            </Button>
          )}

          <Button
            type="button"
            variant={isPublished ? 'outline' : 'default'}
            size="sm"
            onClick={() => onToggleStatus(entry.id)}
          >
            {isPublished ? 'Unpublish' : 'Publish'}
          </Button>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => onEdit(entry)}
          >
            <PenLine className="h-3.5 w-3.5" />
            Edit
          </Button>

          {!confirmDelete ? (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label={`Delete knowledge entry ${entry.title}`}
              onClick={() => setConfirmDelete(true)}
              className="text-subtle-foreground hover:text-destructive hover:bg-destructive-bg"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </Button>
          ) : (
            <div className="flex items-center gap-1 rounded-[6px] border border-destructive-border bg-destructive-bg px-1.5 py-0.5">
              <Button
                type="button"
                variant="destructive"
                size="sm"
                className="h-6 px-2 text-[11.5px]"
                onClick={() => {
                  onDelete(entry.id)
                  setConfirmDelete(false)
                }}
              >
                Delete
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="h-6 px-1.5 text-[11.5px]"
                onClick={() => setConfirmDelete(false)}
              >
                Cancel
              </Button>
            </div>
          )}
        </div>
      </div>

      {/* Expandable Structured Details & FAQs Drawer */}
      {expanded && hasDetails && (
        <div className="rounded-[7px] border border-border bg-surface-subtle p-4 space-y-4">
          {(entry.eligibility ||
            entry.locationAndHours ||
            entry.importantDates ||
            entry.contactDetails) && (
            <div className="grid gap-3 text-[12.5px] sm:grid-cols-2">
              {entry.eligibility && (
                <div className="flex items-start gap-2">
                  <Users className="h-3.5 w-3.5 mt-0.5 shrink-0 text-primary" />
                  <div>
                    <span className="font-semibold text-foreground">
                      Eligibility:{' '}
                    </span>
                    <span className="text-muted-foreground">
                      {entry.eligibility}
                    </span>
                  </div>
                </div>
              )}
              {entry.locationAndHours && (
                <div className="flex items-start gap-2">
                  <MapPin className="h-3.5 w-3.5 mt-0.5 shrink-0 text-primary" />
                  <div>
                    <span className="font-semibold text-foreground">
                      Location &amp; Hours:{' '}
                    </span>
                    <span className="text-muted-foreground">
                      {entry.locationAndHours}
                    </span>
                  </div>
                </div>
              )}
              {entry.importantDates && (
                <div className="flex items-start gap-2">
                  <Calendar className="h-3.5 w-3.5 mt-0.5 shrink-0 text-primary" />
                  <div>
                    <span className="font-semibold text-foreground">
                      Important Dates:{' '}
                    </span>
                    <span className="text-muted-foreground">
                      {entry.importantDates}
                    </span>
                  </div>
                </div>
              )}
              {entry.contactDetails && (
                <div className="flex items-start gap-2">
                  <Phone className="h-3.5 w-3.5 mt-0.5 shrink-0 text-primary" />
                  <div>
                    <span className="font-semibold text-foreground">
                      Contact:{' '}
                    </span>
                    <span className="text-muted-foreground">
                      {entry.contactDetails}
                    </span>
                  </div>
                </div>
              )}
            </div>
          )}

          {entry.instructions && (
            <div className="rounded-[6px] border border-border bg-card px-3 py-2.5 text-[12.5px] text-muted-foreground leading-relaxed">
              <span className="font-semibold text-foreground">
                Instructions:{' '}
              </span>
              {entry.instructions}
            </div>
          )}

          {entry.faqs.length > 0 && (
            <div className="space-y-2 border-t border-border pt-3">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-foreground">
                  <HelpCircle className="h-3.5 w-3.5 text-primary" />
                  Approved FAQs ({entry.faqs.length})
                </span>
              </div>
              <div className="max-h-[340px] overflow-y-auto rounded-[6px] border border-border bg-card divide-y divide-border">
                {entry.faqs.map((faq) => (
                  <div key={faq.id} className="px-3.5 py-2.5 space-y-1 text-[12.5px]">
                    <p className="font-medium text-foreground">
                      {faq.question}
                    </p>
                    <p className="text-muted-foreground leading-relaxed">
                      {faq.answer}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
