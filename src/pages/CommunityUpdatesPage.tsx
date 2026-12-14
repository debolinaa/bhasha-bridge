import { useMemo, useState } from 'react'
import {
  Archive,
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  Clock,
  EyeOff,
  FilePlus2,
  Info,
  Megaphone,
  RotateCcw,
  Search,
  Send,
  Trash2,
} from 'lucide-react'
import { Alert } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { ANNOUNCEMENT_CATEGORIES, LANGUAGE_MAP } from '@/lib/constants'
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

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-[-0.02em] text-foreground">
            Community Updates
          </h1>
          <p className="mt-1 text-[15px] text-muted-foreground max-w-2xl">
            Publish multilingual announcements directly to your Community
            Assistant. Published updates automatically become searchable and
            visible to chatbot visitors — no manual copying required.
          </p>
        </div>

        <div className="flex flex-wrap gap-2 shrink-0">
          <Button variant="outline" size="sm" onClick={onGoToChatbot}>
            Test in Chatbot
          </Button>
          <Button size="sm" onClick={onCreateNew}>
            <FilePlus2 className="h-4 w-4" />
            New Community Update
          </Button>
        </div>
      </div>

      {/* Status Summary Row */}
      <div className="grid gap-3 grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="p-4">
            <div className="text-xs font-medium text-muted-foreground">
              Live in Assistant
            </div>
            <div className="mt-1 text-2xl font-bold text-primary tabular-nums">
              {liveCount}
            </div>
            <p className="mt-0.5 text-[11px] text-muted-foreground">
              Active published updates
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-xs font-medium text-muted-foreground">
              Drafts
            </div>
            <div className="mt-1 text-2xl font-bold text-foreground tabular-nums">
              {draftCount}
            </div>
            <p className="mt-0.5 text-[11px] text-muted-foreground">
              Hidden from chatbot
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-xs font-medium text-muted-foreground">
              Scheduled
            </div>
            <div className="mt-1 text-2xl font-bold text-teal tabular-nums">
              {scheduledCount}
            </div>
            <p className="mt-0.5 text-[11px] text-muted-foreground">
              Held before publish time
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-xs font-medium text-muted-foreground">
              Withdrawn / Archived
            </div>
            <div className="mt-1 text-2xl font-bold text-muted-foreground tabular-nums">
              {inactiveCount}
            </div>
            <p className="mt-0.5 text-[11px] text-muted-foreground">
              Excluded from active answers
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Honest Architectural Disclosure for Scheduling & Storage */}
      <Alert variant="info">
        <Info className="h-4 w-4 shrink-0 mt-0.5" />
        <p className="text-xs leading-relaxed">
          <strong className="font-semibold">
            Prototype Scheduling &amp; Storage Note:
          </strong>{' '}
          Scheduled updates are strictly hidden from the public chatbot before
          publication. True unattended background publishing at a future
          timestamp and cross-device sharing require a persistent backend
          database and server-side scheduler (not simulated with browser timers
          in this <code>localStorage</code> prototype). You can publish any
          scheduled item immediately using <strong>Share to Chatbot</strong>.
        </p>
      </Alert>

      {/* Filter & Search Bar */}
      {announcements.length === 0 ? (
        <Card>
          <CardContent className="p-8 sm:p-10 text-center space-y-4">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-lg bg-primary-soft text-primary">
              <Megaphone className="h-6 w-6" />
            </div>
            <div className="space-y-1.5 max-w-md mx-auto">
              <h2 className="text-lg font-semibold text-foreground">
                No community updates yet
              </h2>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Create a multilingual announcement in Communication Studio,
                review factual checks, and publish it so community members can
                discover it in the chatbot immediately.
              </p>
            </div>
            <Button onClick={onCreateNew}>
              <FilePlus2 className="h-4 w-4" />
              Create First Community Update
            </Button>
          </CardContent>
        </Card>
      ) : (
        <>
          <Card>
            <CardContent className="p-4 space-y-3">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div
                  className="flex flex-wrap rounded-md border border-border bg-surface-subtle p-0.5 self-start"
                  role="group"
                  aria-label="Filter updates by status"
                >
                  {(
                    [
                      ['all', `All (${announcements.length})`],
                      ['published', `Published (${liveCount})`],
                      ['draft', `Drafts (${draftCount})`],
                      ['scheduled', `Scheduled (${scheduledCount})`],
                      ['inactive', `Withdrawn/Archived (${inactiveCount})`],
                    ] as const
                  ).map(([val, label]) => (
                    <button
                      key={val}
                      type="button"
                      aria-pressed={statusTab === val}
                      onClick={() => setStatusTab(val)}
                      className={cn(
                        'rounded-sm px-2.5 py-1.5 text-xs font-semibold transition-colors',
                        statusTab === val
                          ? 'bg-primary text-primary-foreground'
                          : 'text-muted-foreground hover:text-foreground',
                      )}
                    >
                      {label}
                    </button>
                  ))}
                </div>

                <div className="relative flex-1 sm:max-w-xs">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search updates..."
                    aria-label="Search community updates"
                    className="h-9 pl-9 text-sm"
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  aria-pressed={categoryFilter === 'All'}
                  onClick={() => setCategoryFilter('All')}
                  className={cn(
                    'rounded-md border px-2.5 py-1 text-xs font-semibold transition-colors',
                    categoryFilter === 'All'
                      ? 'border-primary bg-primary-soft text-primary'
                      : 'border-border bg-card text-muted-foreground hover:bg-muted',
                  )}
                >
                  All Categories
                </button>
                {ANNOUNCEMENT_CATEGORIES.map((cat) => {
                  const count = announcements.filter(
                    (a) => a.category === cat,
                  ).length
                  if (count === 0) return null
                  return (
                    <button
                      key={cat}
                      type="button"
                      aria-pressed={categoryFilter === cat}
                      onClick={() => setCategoryFilter(cat)}
                      className={cn(
                        'rounded-md border px-2.5 py-1 text-xs font-semibold transition-colors',
                        categoryFilter === cat
                          ? 'border-primary bg-primary-soft text-primary'
                          : 'border-border bg-card text-muted-foreground hover:bg-muted',
                      )}
                    >
                      {cat} ({count})
                    </button>
                  )
                })}
              </div>
            </CardContent>
          </Card>

          {filtered.length === 0 ? (
            <Card>
              <CardContent className="p-8 text-center space-y-2">
                <p className="text-sm font-semibold text-foreground">
                  No updates match your filter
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
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-3">
              {filtered.map((item) => {
                const statusMeta = getAnnouncementStatusMeta(item.status)
                const expired =
                  item.status === 'published' && isUpdateExpired(item.expiresAt)
                const isScheduling = schedulingId === item.id
                const isDeleting = confirmDeleteId === item.id

                return (
                  <Card
                    key={item.id}
                    className={cn(
                      item.status === 'published' && !expired
                        ? 'border-chat-broadcast-border border-l-4 border-l-primary'
                        : item.status === 'withdrawn' ||
                            item.status === 'archived'
                          ? 'border-dashed'
                          : '',
                    )}
                  >
                    <CardContent className="p-5 space-y-3.5">
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                        <div className="min-w-0 space-y-1.5">
                          <div className="flex flex-wrap items-center gap-2">
                            <Badge variant={statusMeta.variant}>
                              {item.status === 'published' ? (
                                <CheckCircle2 className="h-3 w-3" />
                              ) : item.status === 'scheduled' ? (
                                <CalendarClock className="h-3 w-3" />
                              ) : (
                                <EyeOff className="h-3 w-3" />
                              )}
                              {expired ? 'Expired · Hidden' : statusMeta.label}
                            </Badge>
                            <Badge variant="default">{item.category}</Badge>
                            {item.effectiveDate && (
                              <span className="text-xs text-muted-foreground">
                                Event/Effective: {item.effectiveDate}
                              </span>
                            )}
                          </div>

                          <h2 className="text-base font-semibold text-foreground break-words">
                            {item.title}
                          </h2>
                          <p className="text-sm text-muted-foreground line-clamp-2 leading-relaxed">
                            {item.message}
                          </p>

                          <div className="flex flex-wrap items-center gap-2 pt-0.5 text-xs text-muted-foreground">
                            <span className="inline-flex items-center gap-1">
                              <Clock className="h-3.5 w-3.5" />
                              {item.status === 'scheduled' && item.scheduledFor
                                ? `Scheduled for ${formatDisplayDate(item.scheduledFor)}`
                                : item.publishedAt &&
                                    item.status === 'published'
                                  ? `Published ${formatDisplayDate(item.publishedAt)}`
                                  : `Created ${formatDisplayDate(item.createdAt)}`}
                            </span>
                            <span>·</span>
                            <div className="flex flex-wrap gap-1">
                              {item.translations.map((tr) => (
                                <Badge
                                  key={tr.language}
                                  variant="secondary"
                                  className="text-[11px]"
                                >
                                  {LANGUAGE_MAP[tr.language].name}
                                </Badge>
                              ))}
                            </div>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          {item.status !== 'published' && (
                            <Button
                              size="sm"
                              onClick={() =>
                                onUpdateStatus(item.id, 'published')
                              }
                            >
                              <Send className="h-3.5 w-3.5" />
                              Share to Chatbot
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
                            Edit &amp; Share
                            <ArrowRight className="h-3.5 w-3.5" />
                          </Button>

                          {!isDeleting ? (
                            <Button
                              variant="ghost"
                              size="icon"
                              aria-label={`Delete ${item.title}`}
                              onClick={() => setConfirmDeleteId(item.id)}
                              className="text-muted-foreground hover:text-destructive hover:bg-destructive-bg"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          ) : (
                            <div className="flex items-center gap-1 rounded-md border border-destructive-border bg-destructive-bg px-2 py-1">
                              <Button
                                variant="destructive"
                                size="sm"
                                className="h-7 px-2 text-xs"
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
                                className="h-7 px-2 text-xs"
                                onClick={() => setConfirmDeleteId(null)}
                              >
                                Cancel
                              </Button>
                            </div>
                          )}
                        </div>
                      </div>

                      {isScheduling && (
                        <div className="rounded-md border border-border bg-surface-subtle p-3.5 space-y-2.5">
                          <p className="text-xs font-semibold text-foreground">
                            Schedule Publication Date &amp; Time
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
                              className="h-9 rounded-md border border-input bg-card px-3 text-sm text-foreground focus:border-primary focus:outline-none"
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
                            <p className="text-xs font-medium text-destructive">
                              {scheduleError}
                            </p>
                          )}
                          <p className="text-[11.5px] text-muted-foreground">
                            Scheduled updates remain hidden from the chatbot.
                            Automatic background release requires server-side
                            storage &amp; a scheduled worker (not yet active in
                            this browser-only prototype).
                          </p>
                        </div>
                      )}
                    </CardContent>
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
