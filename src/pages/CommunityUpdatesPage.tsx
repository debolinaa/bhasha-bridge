import { useMemo, useState } from 'react'
import {
  Archive,
  CalendarClock,
  EyeOff,
  Info,
  Megaphone,
  PenSquare,
  RotateCcw,
  Search,
  Trash2,
} from 'lucide-react'
import { BhashaMascot } from '@/components/BhashaMascot'
import { Alert } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { ANNOUNCEMENT_CATEGORIES } from '@/lib/constants'
import { formatDisplayDate } from '@/lib/share'
import {
  getAnnouncementStatusMeta,
  isAnnouncementActiveForChatbot,
  isUpdateExpired,
} from '@/lib/updates'
import { cn } from '@/lib/utils'
import type {
  Announcement,
  AnnouncementCategory,
  AnnouncementStatus,
} from '@/types/announcement'

interface CommunityUpdatesPageProps {
  announcements: Announcement[]
  onCreateNew: () => void
  onOpenAnnouncement: (announcement: Announcement) => void
  onUpdateStatus: (
    id: string,
    status: AnnouncementStatus,
    options?: {
      scheduledFor?: string
      effectiveDate?: string
      expiresAt?: string
    },
  ) => boolean
  onDeleteAnnouncement: (id: string) => void
  onGoToChatbot: () => void
}

type StatusTab = 'all' | 'published' | 'draft' | 'scheduled' | 'inactive'

export function CommunityUpdatesPage({
  announcements,
  onCreateNew,
  onOpenAnnouncement,
  onUpdateStatus,
  onDeleteAnnouncement,
  onGoToChatbot,
}: CommunityUpdatesPageProps) {
  const [statusTab, setStatusTab] = useState<StatusTab>('all')
  const [categoryFilter, setCategoryFilter] = useState<
    AnnouncementCategory | 'All'
  >('All')
  const [searchQuery, setSearchQuery] = useState('')
  const [schedulingId, setSchedulingId] = useState<string | null>(null)
  const [scheduleInput, setScheduleInput] = useState('')
  const [scheduleError, setScheduleError] = useState<string | null>(null)
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null)
  const [publishedBannerTitle, setPublishedBannerTitle] = useState<string | null>(
    null,
  )

  const handlePublishUpdate = (item: Announcement) => {
    onUpdateStatus(item.id, 'published')
    setPublishedBannerTitle(item.title)
    window.setTimeout(() => {
      setPublishedBannerTitle((current) =>
        current === item.title ? null : current,
      )
    }, 3800)
  }

  const liveCount = announcements.filter((a) =>
    isAnnouncementActiveForChatbot(a),
  ).length
  const draftCount = announcements.filter((a) => a.status === 'draft').length
  const scheduledCount = announcements.filter(
    (a) => a.status === 'scheduled',
  ).length
  const inactiveCount = announcements.filter(
    (a) => a.status === 'withdrawn' || a.status === 'archived',
  ).length

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return announcements.filter((item) => {
      if (statusTab === 'published' && item.status !== 'published') return false
      if (statusTab === 'draft' && item.status !== 'draft') return false
      if (statusTab === 'scheduled' && item.status !== 'scheduled') return false
      if (
        statusTab === 'inactive' &&
        item.status !== 'withdrawn' &&
        item.status !== 'archived'
      ) {
        return false
      }
      if (categoryFilter !== 'All' && item.category !== categoryFilter) {
        return false
      }
      if (!q) return true
      return (
        item.title.toLowerCase().includes(q) ||
        item.message.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
      )
    })
  }, [announcements, statusTab, categoryFilter, searchQuery])

  const openScheduler = (item: Announcement) => {
    setSchedulingId(item.id)
    setScheduleError(null)
    if (item.scheduledFor) {
      const d = new Date(item.scheduledFor)
      if (!Number.isNaN(d.getTime())) {
        setScheduleInput(d.toISOString().slice(0, 16))
        return
      }
    }
    const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000)
    setScheduleInput(tomorrow.toISOString().slice(0, 16))
  }

  const handleSaveSchedule = (id: string) => {
    if (!scheduleInput) {
      setScheduleError('Please choose a future publication date and time.')
      return
    }
    const parsed = new Date(scheduleInput)
    if (Number.isNaN(parsed.getTime()) || parsed.getTime() <= Date.now()) {
      setScheduleError('Scheduled time must be in the future.')
      return
    }
    onUpdateStatus(id, 'scheduled', { scheduledFor: parsed.toISOString() })
    setSchedulingId(null)
    setScheduleError(null)
  }

  const tabs: ReadonlyArray<{ id: StatusTab; label: string; count: number }> = [
    { id: 'all', label: 'All', count: announcements.length },
    { id: 'published', label: 'Live in WhatsApp Chatbot', count: liveCount },
    { id: 'draft', label: 'Drafts', count: draftCount },
    { id: 'scheduled', label: 'Scheduled', count: scheduledCount },
    { id: 'inactive', label: 'Withdrawn & Archived', count: inactiveCount },
  ]

  return (
    <div className="space-y-5">
      {/* Page Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1.5">
          <h1 className="type-page-title text-[28px] sm:text-[32px] text-foreground">
            Community Updates
          </h1>
          <p className="text-[13.5px] text-muted-foreground max-w-2xl">
            Manage announcements broadcast to your WhatsApp Chatbot. Published
            updates appear immediately as official organisation messages.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <Button variant="outline" size="sm" onClick={onGoToChatbot}>
            Test in WhatsApp Chatbot
          </Button>
          <Button size="sm" onClick={onCreateNew}>
            <PenSquare className="h-3.5 w-3.5" />
            New Update
          </Button>
        </div>
      </div>

      {publishedBannerTitle && (
        <Alert variant="success" role="status" className="items-center">
          <BhashaMascot character="udaan" mood="celebrate" size={44} />
          <div className="flex flex-1 flex-wrap items-center justify-between gap-2">
            <p className="text-[13px] font-medium">
              <strong>{publishedBannerTitle}</strong> is now live in your
              WhatsApp Chatbot!
            </p>
            <button
              type="button"
              onClick={onGoToChatbot}
              className="text-[12.5px] font-semibold underline hover:no-underline"
            >
              Preview in WhatsApp Chatbot
            </button>
          </div>
        </Alert>
      )}

      {announcements.length === 0 ? (
        <div className="rounded-[14px] border border-border bg-card px-6 py-12 text-center space-y-3 shadow-[0_1px_3px_rgba(28,36,30,0.06)]">
          <div className="mx-auto flex justify-center">
            <BhashaMascot character="udaan" mood="idle" size={82} />
          </div>
          <div className="space-y-1 max-w-md mx-auto">
            <h2 className="text-[15px] font-semibold text-foreground">
              No community updates yet
            </h2>
            <p className="text-[13px] text-muted-foreground leading-relaxed">
              Create a multilingual announcement, review factual checks, and
              click Share to WhatsApp Chatbot to broadcast it to visitors.
            </p>
          </div>
          <Button size="default" onClick={onCreateNew}>
            <PenSquare className="h-3.5 w-3.5" />
            Create First Update
          </Button>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Friendly Pill Status Filter Bar (matching Chatbot Preview controls) */}
          <div
            className="inline-flex flex-wrap items-center gap-1 rounded-full border border-border bg-card p-1 shadow-[0_1px_2px_rgba(28,36,30,0.04)]"
            role="tablist"
            aria-label="Filter updates by status"
          >
            {tabs.map((tab) => {
              const active = statusTab === tab.id
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setStatusTab(tab.id)}
                  className={cn(
                    'inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1 text-[12.5px] font-medium transition-colors duration-150',
                    active
                      ? 'bg-primary-soft text-primary font-semibold'
                      : 'text-muted-foreground hover:bg-surface-subtle hover:text-foreground',
                  )}
                >
                  <span>{tab.label}</span>
                  <span
                    className={cn(
                      'text-[11px] tabular-nums',
                      active
                        ? 'font-semibold text-primary'
                        : 'text-subtle-foreground',
                    )}
                  >
                    {tab.count}
                  </span>
                </button>
              )
            })}
          </div>

          {/* Compact Search & Category Toolbar */}
          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative flex-1 sm:max-w-xs">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-subtle-foreground" />
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search updates..."
                aria-label="Search community updates"
                className="pl-8.5"
              />
            </div>

            <div className="flex items-center gap-2">
              <label
                htmlFor="updates-category-select"
                className="text-[12px] font-medium text-muted-foreground shrink-0"
              >
                Category
              </label>
              <select
                id="updates-category-select"
                value={categoryFilter}
                onChange={(e) =>
                  setCategoryFilter(
                    e.target.value as AnnouncementCategory | 'All',
                  )
                }
                className="h-9 rounded-[8px] border border-input bg-card px-2.5 text-[13px] text-foreground focus:border-primary focus:outline-none focus:ring-[3px] focus:ring-primary/14"
              >
                <option value="All">All categories</option>
                {ANNOUNCEMENT_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Hairline-Divided List Container */}
          {filtered.length === 0 ? (
            <div className="rounded-[14px] border border-border bg-card p-8 text-center space-y-2.5 shadow-[0_1px_3px_rgba(28,36,30,0.06)]">
              <p className="text-[13.5px] font-medium text-foreground">
                No updates match your current filter
              </p>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setStatusTab('all')
                  setCategoryFilter('All')
                  setSearchQuery('')
                }}
              >
                Clear filters
              </Button>
            </div>
          ) : (
            <div className="rounded-[14px] border border-border bg-card shadow-[0_1px_3px_rgba(28,36,30,0.06)] divide-y divide-border overflow-hidden">
              {filtered.map((item) => {
                const statusMeta = getAnnouncementStatusMeta(item.status)
                const expired =
                  item.status === 'published' && isUpdateExpired(item.expiresAt)
                const isLive = item.status === 'published' && !expired
                const isScheduling = schedulingId === item.id
                const isDeleting = confirmDeleteId === item.id

                const dotColor = isLive
                  ? 'bg-success'
                  : item.status === 'scheduled'
                    ? 'bg-teal'
                    : item.status === 'draft'
                      ? 'bg-warning-text'
                      : 'bg-subtle-foreground'

                return (
                  <div
                    key={item.id}
                    className="px-4 py-4 sm:px-5 transition-colors duration-150 hover:bg-sage-50/55 space-y-3"
                  >
                    <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
                      {/* Left Content */}
                      <div className="min-w-0 flex-1 space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2 text-[12px]">
                          <span className="inline-flex items-center gap-1.5 font-medium text-foreground">
                            <span
                              className={cn(
                                'h-2 w-2 rounded-full shrink-0',
                                dotColor,
                              )}
                            />
                            {expired ? 'Expired' : statusMeta.label}
                          </span>
                          <span className="text-subtle-foreground">·</span>
                          <span className="text-muted-foreground">
                            {item.category}
                          </span>
                          {item.effectiveDate && (
                            <>
                              <span className="text-subtle-foreground">·</span>
                              <span className="text-muted-foreground">
                                Event {item.effectiveDate}
                              </span>
                            </>
                          )}
                        </div>

                        <button
                          type="button"
                          onClick={() => onOpenAnnouncement(item)}
                          className="text-left text-[15px] font-semibold tracking-[-0.015em] text-foreground hover:text-primary transition-colors break-words"
                        >
                          {item.title}
                        </button>

                        <p className="text-[13px] text-muted-foreground line-clamp-2 leading-relaxed">
                          {item.message}
                        </p>

                        <div className="flex flex-wrap items-center gap-2 pt-0.5 text-[11.5px] text-subtle-foreground">
                          <span>
                            {item.status === 'scheduled' && item.scheduledFor
                              ? `Scheduled ${formatDisplayDate(item.scheduledFor)}`
                              : item.publishedAt && item.status === 'published'
                                ? `Published ${formatDisplayDate(item.publishedAt)}`
                                : `Created ${formatDisplayDate(item.createdAt)}`}
                          </span>
                          <span>·</span>
                          <span className="uppercase tracking-[0.03em] font-medium">
                            {item.translations
                              .map((tr) => tr.language)
                              .join(' / ')}
                          </span>
                        </div>
                      </div>

                      {/* Right Inline Actions */}
                      <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                        {item.status !== 'published' && (
                          <Button
                            size="sm"
                            onClick={() => handlePublishUpdate(item)}
                          >
                            <Megaphone className="h-3.5 w-3.5" />
                            Share to WhatsApp Chatbot
                          </Button>
                        )}

                        {(item.status === 'draft' ||
                          item.status === 'scheduled') && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => openScheduler(item)}
                          >
                            <CalendarClock className="h-3.5 w-3.5" />
                            Schedule
                          </Button>
                        )}

                        {item.status === 'published' && (
                          <>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() =>
                                onUpdateStatus(item.id, 'withdrawn')
                              }
                            >
                              <EyeOff className="h-3.5 w-3.5" />
                              Withdraw
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() =>
                                onUpdateStatus(item.id, 'archived')
                              }
                            >
                              <Archive className="h-3.5 w-3.5" />
                              Archive
                            </Button>
                          </>
                        )}

                        {(item.status === 'withdrawn' ||
                          item.status === 'archived') && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => onUpdateStatus(item.id, 'draft')}
                          >
                            <RotateCcw className="h-3.5 w-3.5" />
                            Move to Draft
                          </Button>
                        )}

                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => onOpenAnnouncement(item)}
                        >
                          Review
                        </Button>

                        {!isDeleting ? (
                          <Button
                            variant="ghost"
                            size="icon"
                            aria-label={`Delete ${item.title}`}
                            onClick={() => setConfirmDeleteId(item.id)}
                            className="text-subtle-foreground hover:text-destructive hover:bg-destructive-bg"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        ) : (
                          <div className="flex items-center gap-1 rounded-[6px] border border-destructive-border bg-destructive-bg px-1.5 py-0.5">
                            <Button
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

                    {isScheduling && (
                      <div className="rounded-[6px] border border-border bg-surface-subtle p-3.5 space-y-2.5">
                        <p className="text-[12px] font-medium text-foreground">
                          Schedule publication date &amp; time
                        </p>
                        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                          <input
                            type="datetime-local"
                            value={scheduleInput}
                            onChange={(e) => {
                              setScheduleInput(e.target.value)
                              setScheduleError(null)
                            }}
                            aria-label="Scheduled publication date and time"
                            className="h-8 rounded-[6px] border border-input bg-card px-2.5 text-[13px] text-foreground focus:border-primary focus:outline-none"
                          />
                          <Button
                            size="sm"
                            onClick={() => handleSaveSchedule(item.id)}
                          >
                            Save Schedule
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setSchedulingId(null)}
                          >
                            Cancel
                          </Button>
                        </div>
                        {scheduleError && (
                          <p className="text-[12px] font-medium text-destructive">
                            {scheduleError}
                          </p>
                        )}
                        <p className="text-[11.5px] text-muted-foreground">
                          Scheduled items remain hidden from the Public WhatsApp Chatbot.
                          Automatic unattended release requires server-side
                          storage and a scheduled job.
                        </p>
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          )}

          {/* Subtle Footnote Disclosure */}
          <p className="flex items-start gap-2 text-[12px] text-subtle-foreground leading-relaxed pt-1">
            <Info className="h-3.5 w-3.5 shrink-0 mt-0.5" />
            <span>
              Prototype note: Scheduled items stay hidden from the WhatsApp Chatbot until
              published. Unattended timed release and cross-device syncing
              require a shared backend database rather than browser{' '}
              <code>localStorage</code>.
            </span>
          </p>
        </div>
      )}
    </div>
  )
}
