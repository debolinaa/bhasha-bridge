import { useMemo, useState } from 'react'
import {
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  PenSquare,
  Search,
  Trash2,
} from 'lucide-react'
import { BhashaMascot } from '@/components/BhashaMascot'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { ANNOUNCEMENT_CATEGORIES, LANGUAGE_MAP } from '@/lib/constants'
import { copyTextToClipboard, formatDisplayDate } from '@/lib/share'
import {
  getAnnouncementStatusMeta,
  isAnnouncementActiveForChatbot,
} from '@/lib/updates'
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
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1.5">
          <h1 className="type-page-title text-[28px] sm:text-[32px] text-foreground">
            Announcement History
          </h1>
          <p className="text-[13.5px] text-muted-foreground">
            Browse saved announcements, preview or copy translations, and reopen
            any draft to share to your WhatsApp Chatbot.
          </p>
        </div>

        <Button size="sm" onClick={onCreateNew} className="w-full sm:w-auto">
          <PenSquare className="h-3.5 w-3.5" />
          New Announcement
        </Button>
      </div>

      {announcements.length === 0 ? (
        <div className="rounded-[14px] border border-border bg-card px-6 py-12 text-center space-y-3 shadow-[0_1px_3px_rgba(28,36,30,0.06)]">
          <div className="mx-auto flex justify-center">
            <BhashaMascot character="pothi" mood="idle" size={82} />
          </div>
          <div className="space-y-1 max-w-md mx-auto">
            <h2 className="text-[15px] font-semibold text-foreground">
              Your announcement history is empty
            </h2>
            <p className="text-[13px] text-muted-foreground leading-relaxed">
              Announcements and their reviewed translations are saved locally in
              this browser so your team can reuse them anytime.
            </p>
          </div>
          <Button size="default" onClick={onCreateNew}>
            <PenSquare className="h-3.5 w-3.5" />
            Create First Announcement
          </Button>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Compact Search & Category Toolbar */}
          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative flex-1 sm:max-w-sm">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-subtle-foreground" />
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search title, message, or translation..."
                aria-label="Search announcement history"
                className="pl-8.5"
              />
            </div>

            <div className="flex items-center gap-2">
              <label
                htmlFor="history-category-select"
                className="text-[12px] font-medium text-muted-foreground shrink-0"
              >
                Category
              </label>
              <select
                id="history-category-select"
                value={selectedCategory}
                onChange={(e) =>
                  setSelectedCategory(
                    e.target.value as AnnouncementCategory | 'All',
                  )
                }
                className="h-9 rounded-[8px] border border-input bg-card px-2.5 text-[13px] text-foreground focus:border-primary focus:outline-none focus:ring-[3px] focus:ring-primary/14"
              >
                <option value="All">
                  All categories ({announcements.length})
                </option>
                {ANNOUNCEMENT_CATEGORIES.map((cat) => {
                  const count = announcements.filter(
                    (a) => a.category === cat,
                  ).length
                  if (count === 0) return null
                  return (
                    <option key={cat} value={cat}>
                      {cat} ({count})
                    </option>
                  )
                })}
              </select>
            </div>
          </div>

          {filteredAnnouncements.length === 0 ? (
            <div className="rounded-[14px] border border-border bg-card p-8 text-center space-y-2.5 shadow-[0_1px_3px_rgba(28,36,30,0.06)]">
              <p className="text-[13.5px] font-medium text-foreground">
                No announcements match your search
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
            </div>
          ) : (
            <div className="rounded-[14px] border border-border bg-card shadow-[0_1px_3px_rgba(28,36,30,0.06)] divide-y divide-border overflow-hidden">
              {filteredAnnouncements.map((item) => {
                const isExpanded = expandedId === item.id
                const isConfirmingDelete = confirmDeleteId === item.id
                const isLive = isAnnouncementActiveForChatbot(item)
                const statusMeta = getAnnouncementStatusMeta(item.status)

                return (
                  <div key={item.id} className="px-4 py-3.5 sm:px-5 transition-colors duration-150 hover:bg-sage-50/55 space-y-3">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex flex-wrap items-center gap-2 text-[12px]">
                          <span className="inline-flex items-center gap-1.5 font-medium text-foreground">
                            <span
                              className={cn(
                                'h-2 w-2 rounded-full',
                                isLive
                                  ? 'bg-success'
                                  : item.status === 'draft'
                                    ? 'bg-warning-text'
                                    : 'bg-subtle-foreground',
                              )}
                            />
                            {isLive ? 'Live' : statusMeta.label}
                          </span>
                          <span className="text-subtle-foreground">·</span>
                          <span className="text-muted-foreground">
                            {item.category}
                          </span>
                          <span className="text-subtle-foreground">·</span>
                          <span className="text-subtle-foreground">
                            {formatDisplayDate(item.createdAt)}
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={() => onOpenAnnouncement(item)}
                          className="text-left text-[14.5px] font-semibold text-foreground hover:text-primary transition-colors break-words"
                        >
                          {item.title}
                        </button>

                        <div className="flex flex-wrap items-center gap-1.5 text-[11.5px] text-subtle-foreground">
                          {item.translations.map((tr, idx) => {
                            const meta = LANGUAGE_MAP[tr.language]
                            return (
                              <span
                                key={tr.language}
                                className="inline-flex items-center gap-1.5"
                              >
                                {idx > 0 && <span>·</span>}
                                <span className="text-muted-foreground font-medium">
                                  {meta.name}
                                </span>
                              </span>
                            )
                          })}
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() =>
                            setExpandedId(isExpanded ? null : item.id)
                          }
                          aria-expanded={isExpanded}
                        >
                          {isExpanded ? (
                            <>
                              <ChevronUp className="h-3.5 w-3.5" />
                              Hide
                            </>
                          ) : (
                            <>
                              <ChevronDown className="h-3.5 w-3.5" />
                              Preview
                            </>
                          )}
                        </Button>

                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => onOpenAnnouncement(item)}
                        >
                          Open
                        </Button>

                        {!isConfirmingDelete ? (
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            onClick={() => setConfirmDeleteId(item.id)}
                            aria-label={`Delete announcement ${item.title}`}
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
                                onDeleteAnnouncement(item.id)
                                setConfirmDeleteId(null)
                              }}
                            >
                              Delete
                            </Button>
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              className="h-6 px-1.5 text-[11.5px]"
                              onClick={() => setConfirmDeleteId(null)}
                            >
                              Cancel
                            </Button>
                          </div>
                        )}
                      </div>
                    </div>

                    {isExpanded && (
                      <div className="border-t border-border pt-3 grid gap-2.5">
                        {item.translations.map((tr) => {
                          const meta = LANGUAGE_MAP[tr.language]
                          const key = `${item.id}-${tr.language}`
                          const isCopied = copiedKey === key
                          return (
                            <div
                              key={tr.language}
                              className="rounded-[6px] border border-border bg-surface-subtle p-3.5 space-y-2"
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-[12px] font-semibold text-foreground">
                                  {meta.name}
                                  {meta.nativeName !== meta.name && (
                                    <span
                                      className={cn(
                                        'ml-1.5 font-normal text-muted-foreground',
                                        meta.scriptClass,
                                      )}
                                    >
                                      {meta.nativeName}
                                    </span>
                                  )}
                                </span>
                                <Button
                                  type="button"
                                  variant="outline"
                                  size="sm"
                                  className={cn(
                                    'h-7 px-2 text-[12px]',
                                    isCopied &&
                                      'border-success-border bg-success-bg text-success',
                                  )}
                                  onClick={() =>
                                    handleQuickCopy(key, tr.editedText)
                                  }
                                >
                                  {isCopied ? (
                                    <>
                                      <Check className="h-3 w-3" />
                                      Copied
                                    </>
                                  ) : (
                                    <>
                                      <Copy className="h-3 w-3" />
                                      Copy
                                    </>
                                  )}
                                </Button>
                              </div>
                              <p
                                lang={tr.language}
                                className={cn(
                                  'whitespace-pre-wrap text-[13px] text-foreground',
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
                )
              })}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
