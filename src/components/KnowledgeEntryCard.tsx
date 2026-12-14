import { useState } from 'react'
import type { KnowledgeEntry } from '@shared/assistantTypes'
import {
  Calendar,
  CheckCircle2,
  EyeOff,
  HelpCircle,
  MapPin,
  PenLine,
  Phone,
  Trash2,
  Users,
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { formatShortDate } from '@/lib/share'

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
  const [confirmDelete, setConfirmDelete] = useState(false)
  const isPublished = entry.status === 'published'

  return (
    <Card
      className={
        isPublished
          ? 'border-border'
          : 'border-warning-border border-l-4 border-l-warning-text/60'
      }
    >
      <CardContent className="p-5 space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0 space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              {isPublished ? (
                <Badge variant="success">
                  <CheckCircle2 className="h-3 w-3" />
                  Published · Used by Assistant
                </Badge>
              ) : (
                <Badge variant="warning">
                  <EyeOff className="h-3 w-3" />
                  Draft · Hidden from Assistant
                </Badge>
              )}
              <Badge variant="default">{entry.category}</Badge>
              <span className="text-xs text-muted-foreground">
                Updated {formatShortDate(entry.updatedAt)}
              </span>
            </div>

            <h3 className="text-base font-semibold text-foreground break-words">
              {entry.title}
            </h3>
            <p className="text-sm text-foreground/85 leading-relaxed whitespace-pre-wrap">
              {entry.description}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <Button
              type="button"
              variant={isPublished ? 'outline' : 'default'}
              size="sm"
              onClick={() => onToggleStatus(entry.id)}
            >
              {isPublished ? 'Move to Draft' : 'Publish Entry'}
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
                className="text-muted-foreground hover:text-destructive hover:bg-destructive-bg"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            ) : (
              <div className="flex items-center gap-1.5 rounded-md border border-destructive-border bg-destructive-bg px-2 py-1">
                <span className="text-xs font-medium text-destructive">
                  Delete?
                </span>
                <Button
                  type="button"
                  variant="destructive"
                  size="sm"
                  className="h-7 px-2.5 text-xs"
                  onClick={() => {
                    onDelete(entry.id)
                    setConfirmDelete(false)
                  }}
                >
                  Yes
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="h-7 px-2 text-xs"
                  onClick={() => setConfirmDelete(false)}
                >
                  Cancel
                </Button>
              </div>
            )}
          </div>
        </div>

        {/* Structured Metadata Grid */}
        {(entry.eligibility ||
          entry.locationAndHours ||
          entry.importantDates ||
          entry.contactDetails) && (
          <div className="grid gap-2.5 border-t border-border pt-3.5 text-xs sm:grid-cols-2">
            {entry.eligibility && (
              <div className="flex items-start gap-2 text-muted-foreground">
                <Users className="h-3.5 w-3.5 mt-0.5 shrink-0 text-primary" />
                <div>
                  <span className="font-semibold text-foreground">
                    Eligibility:{' '}
                  </span>
                  <span>{entry.eligibility}</span>
                </div>
              </div>
            )}
            {entry.locationAndHours && (
              <div className="flex items-start gap-2 text-muted-foreground">
                <MapPin className="h-3.5 w-3.5 mt-0.5 shrink-0 text-primary" />
                <div>
                  <span className="font-semibold text-foreground">
                    Location &amp; Hours:{' '}
                  </span>
                  <span>{entry.locationAndHours}</span>
                </div>
              </div>
            )}
            {entry.importantDates && (
              <div className="flex items-start gap-2 text-muted-foreground">
                <Calendar className="h-3.5 w-3.5 mt-0.5 shrink-0 text-primary" />
                <div>
                  <span className="font-semibold text-foreground">
                    Important Dates:{' '}
                  </span>
                  <span>{entry.importantDates}</span>
                </div>
              </div>
            )}
            {entry.contactDetails && (
              <div className="flex items-start gap-2 text-muted-foreground">
                <Phone className="h-3.5 w-3.5 mt-0.5 shrink-0 text-primary" />
                <div>
                  <span className="font-semibold text-foreground">
                    Contact:{' '}
                  </span>
                  <span>{entry.contactDetails}</span>
                </div>
              </div>
            )}
          </div>
        )}

        {entry.instructions && (
          <div className="rounded-md bg-surface-subtle border border-border px-3 py-2 text-xs text-muted-foreground">
            <span className="font-semibold text-foreground">
              Instructions:{' '}
            </span>
            {entry.instructions}
          </div>
        )}

        {entry.faqs.length > 0 && (
          <div className="space-y-2 border-t border-border pt-3">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
              <HelpCircle className="h-3.5 w-3.5 text-teal" />
              <span>
                Frequently Asked Questions ({entry.faqs.length})
              </span>
            </div>
            <div className="space-y-1.5">
              {entry.faqs.map((faq) => (
                <div
                  key={faq.id}
                  className="rounded-md border border-border bg-surface-subtle px-3 py-2 text-xs space-y-0.5"
                >
                  <p className="font-semibold text-foreground">
                    Q: {faq.question}
                  </p>
                  <p className="text-muted-foreground">A: {faq.answer}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
