import { useMemo, useState } from 'react'
import {
  ArrowRight,
  Check,
  Clock,
  Copy,
  Eye,
  EyeOff,
  FilePlus2,
  FolderClock,
  Search,
  Trash2,
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { ANNOUNCEMENT_CATEGORIES, LANGUAGE_MAP } from '@/lib/constants'
import { copyTextToClipboard, formatDisplayDate } from '@/lib/share'
import { cn } from '@/lib/utils'
import type { Announcement, AnnouncementCategory } from '@/types/announcement'

interface HistoryPageProps {
  announcements: Announcement[]
  onOpenAnnouncement: (announcement: Announcement) => void
  onDeleteAnnouncement: (id: string) => void
  onCreateNew: () => void
}

export function HistoryPage({
  announcements,
  onOpenAnnouncement,
  onDeleteAnnouncement,
  onCreateNew,
}: HistoryPageProps) {
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState<
    AnnouncementCategory | 'All'
  >('All')
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null)
  const [copiedKey, setCopiedKey] = useState<string | null>(null)

  const filteredAnnouncements = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return announcements.filter((item) => {
      if (selectedCategory !== 'All' && item.category !== selectedCategory) {
        return false
      }
      if (!q) return true
      return (
        item.title.toLowerCase().includes(q) ||
        item.message.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.translations.some((tr) => tr.editedText.toLowerCase().includes(q))
      )
    })
  }, [announcements, searchQuery, selectedCategory])

  const handleQuickCopy = async (key: string, text: string) => {
    const ok = await copyTextToClipboard(text)
    if (ok) {
      setCopiedKey(key)
      window.setTimeout(() => {
        setCopiedKey((current) => (current === key ? null : current))
      }, 2200)
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-[-0.02em] text-foreground">
            Announcement History
          </h1>
          <p className="mt-1 text-[15px] text-muted-foreground">
            Reopen previous announcements, preview translations, copy messages,
            or share them to your Community Chatbot.
          </p>
        </div>

        <Button onClick={onCreateNew} className="w-full sm:w-auto">
          <FilePlus2 className="h-4 w-4" />
          Create New Announcement
        </Button>
      </div>

      {/* Empty State when no announcements exist */}
      {announcements.length === 0 ? (
        <Card>
          <CardContent className="p-8 sm:p-12 text-center space-y-4">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-lg bg-primary-soft text-primary">
              <FolderClock className="h-6 w-6" />
            </div>
            <div className="space-y-1.5 max-w-md mx-auto">
              <h2 className="text-lg font-semibold text-foreground">
                Your announcement history is empty
              </h2>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Every announcement and its translations are saved automatically
                in this browser so your team can reopen, edit, or share them
                again later.
              </p>
            </div>
            <div className="pt-2">
              <Button size="lg" onClick={onCreateNew}>
                <FilePlus2 className="h-4 w-4" />
                Create Your First Announcement
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        <>
          {/* Search & Category Filter */}
          <Card>
            <CardContent className="p-4 space-y-3">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search announcements by title, keyword, or translation..."
                  aria-label="Search announcement history"
                  className="pl-10"
                />
              </div>

              <div
                className="flex flex-wrap items-center gap-1.5"
                role="group"
                aria-label="Filter by category"
              >
                <button
                  type="button"
                  onClick={() => setSelectedCategory('All')}
                  aria-pressed={selectedCategory === 'All'}
                  className={cn(
                    'rounded-md border px-2.5 py-1 text-xs font-semibold transition-colors',
                    selectedCategory === 'All'
                      ? 'border-primary bg-primary text-primary-foreground'
                      : 'border-border bg-card text-muted-foreground hover:bg-muted hover:text-foreground',
                  )}
                >
                  All ({announcements.length})
                </button>
                {ANNOUNCEMENT_CATEGORIES.map((cat) => {
                  const count = announcements.filter(
                    (a) => a.category === cat,
                  ).length
                  if (count === 0) return null
                  const active = selectedCategory === cat
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setSelectedCategory(cat)}
                      aria-pressed={active}
                      className={cn(
                        'rounded-md border px-2.5 py-1 text-xs font-semibold transition-colors',
                        active
                          ? 'border-primary bg-primary text-primary-foreground'
                          : 'border-border bg-card text-muted-foreground hover:bg-muted hover:text-foreground',
                      )}
                    >
                      {cat} ({count})
                    </button>
                  )
                })}
              </div>
            </CardContent>
          </Card>

          {/* Results List */}
          {filteredAnnouncements.length === 0 ? (
            <Card>
              <CardContent className="p-8 text-center space-y-3">
                <p className="text-base font-semibold text-foreground">
                  No announcements match your search
                </p>
                <p className="text-sm text-muted-foreground">
                  Try clearing the search box or choosing &ldquo;All&rdquo;
                  categories.
                </p>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setSearchQuery('')
                    setSelectedCategory('All')
                  }}
                >
                  Clear filters
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-3">
              {filteredAnnouncements.map((item) => {
                const isExpanded = expandedId === item.id
                const isConfirmingDelete = confirmDeleteId === item.id

                return (
                  <Card key={item.id} className="overflow-hidden">
                    <div className="p-5 space-y-4">
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                        <div className="min-w-0 space-y-1.5">
                          <div className="flex flex-wrap items-center gap-2">
                            <Badge variant="default">{item.category}</Badge>
                            <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                              <Clock className="h-3.5 w-3.5" />
                              {formatDisplayDate(item.createdAt)}
                            </span>
                          </div>

                          <h2 className="text-base font-semibold text-foreground break-words">
                            {item.title}
                          </h2>

                          <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                            <span className="text-xs text-muted-foreground">
                              Generated:
                            </span>
                            {item.translations.map((tr) => {
                              const meta = LANGUAGE_MAP[tr.language]
                              return (
                                <Badge
                                  key={tr.language}
                                  variant="secondary"
                                  className="text-xs font-medium"
                                >
                                  {meta.name}
                                  {meta.nativeName !== meta.name && (
                                    <span
                                      className={cn(
                                        'ml-1 opacity-80',
                                        meta.scriptClass,
                                      )}
                                    >
                                      ({meta.nativeName})
                                    </span>
                                  )}
                                </Badge>
                              )
                            })}
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() =>
                              setExpandedId(isExpanded ? null : item.id)
                            }
                            aria-expanded={isExpanded}
                          >
                            {isExpanded ? (
                              <>
                                <EyeOff className="h-4 w-4" />
                                Hide Preview
                              </>
                            ) : (
                              <>
                                <Eye className="h-4 w-4" />
                                Preview
                              </>
                            )}
                          </Button>

                          <Button
                            type="button"
                            size="sm"
                            onClick={() => onOpenAnnouncement(item)}
                          >
                            Open &amp; Share
                            <ArrowRight className="h-4 w-4" />
                          </Button>

                          {!isConfirmingDelete ? (
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              onClick={() => setConfirmDeleteId(item.id)}
                              aria-label={`Delete announcement ${item.title}`}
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
                                  onDeleteAnnouncement(item.id)
                                  setConfirmDeleteId(null)
                                }}
                              >
                                Yes
                              </Button>
                              <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                className="h-7 px-2 text-xs"
                                onClick={() => setConfirmDeleteId(null)}
                              >
                                Cancel
                              </Button>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Expandable Translation Preview */}
                      {isExpanded && (
                        <div className="border-t border-border pt-4 space-y-3">
                          {item.translations.map((tr) => {
                            const meta = LANGUAGE_MAP[tr.language]
                            const key = `${item.id}-${tr.language}`
                            const isCopied = copiedKey === key
                            return (
                              <div
                                key={tr.language}
                                className="rounded-md border border-border bg-surface-subtle p-4 space-y-2.5"
                              >
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                  <div className="flex items-center gap-2">
                                    <span className="text-xs font-bold uppercase tracking-wide text-primary">
                                      {meta.name}
                                    </span>
                                    {meta.nativeName !== meta.name && (
                                      <span
                                        className={cn(
                                          'text-xs font-semibold text-muted-foreground',
                                          meta.scriptClass,
                                        )}
                                      >
                                        · {meta.nativeName}
                                      </span>
                                    )}
                                    {tr.isEdited && (
                                      <Badge
                                        variant="warning"
                                        className="text-[10.5px]"
                                      >
                                        Edited
                                      </Badge>
                                    )}
                                  </div>

                                  <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    className={cn(
                                      'h-8 text-xs',
                                      isCopied &&
                                        'border-success-border bg-success-bg text-success',
                                    )}
                                    onClick={() =>
                                      handleQuickCopy(key, tr.editedText)
                                    }
                                  >
                                    {isCopied ? (
                                      <>
                                        <Check className="h-3.5 w-3.5" />
                                        Copied!
                                      </>
                                    ) : (
                                      <>
                                        <Copy className="h-3.5 w-3.5" />
                                        Copy
                                      </>
                                    )}
                                  </Button>
                                </div>
                                <p
                                  lang={tr.language}
                                  className={cn(
                                    'whitespace-pre-wrap text-sm text-foreground',
                                    meta.scriptClass,
                                  )}
                                >
                                  {tr.editedText}
                                </p>
                              </div>
                            )
                          })}
                        </div>
                      )}
                    </div>
                  </Card>
                )
              })}
            </div>
          )}
        </>
      )}
    </div>
  )
}
