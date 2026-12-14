import { useState } from 'react'
import {
  AlertTriangle,
  Archive,
  ArrowLeft,
  CalendarClock,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  ExternalLink,
  EyeOff,
  FilePlus2,
  Megaphone,
  PenLine,
} from 'lucide-react'
import { TranslationCard } from '@/components/TranslationCard'
import { Alert } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { LANGUAGE_MAP } from '@/lib/constants'
import { formatDisplayDate } from '@/lib/share'
import {
  getAnnouncementStatusMeta,
  isAnnouncementActiveForChatbot,
  isUpdateExpired,
} from '@/lib/updates'
import { cn } from '@/lib/utils'
import type {
  Announcement,
  AnnouncementStatus,
  LanguageCode,
} from '@/types/announcement'

interface ResultsPageProps {
  announcement: Announcement | null
  justSaved: boolean
  organisationName: string
  protectedTerms: string[]
  onUpdateTranslation: (
    announcementId: string,
    language: LanguageCode,
    nextText: string,
  ) => void
  onResetTranslation: (announcementId: string, language: LanguageCode) => void
  onUpdateAnnouncementStatus: (
    announcementId: string,
    status: AnnouncementStatus,
    options?: {
      scheduledFor?: string
      effectiveDate?: string
      expiresAt?: string
    },
  ) => boolean
  onEditOriginal: (announcement: Announcement) => void
  onCreateNew: () => void
  onBackToHistory: () => void
  onGoToChatbot: () => void
  onOpenPublicChatbot: () => void
}

export function ResultsPage({
  announcement,
  justSaved,
  organisationName,
  protectedTerms,
  onUpdateTranslation,
  onResetTranslation,
  onUpdateAnnouncementStatus,
  onEditOriginal,
  onCreateNew,
  onBackToHistory,
  onGoToChatbot,
  onOpenPublicChatbot,
}: ResultsPageProps) {
  const [showOriginal, setShowOriginal] = useState(false)
  const [showScheduler, setShowScheduler] = useState(false)
  const [effectiveDate, setEffectiveDate] = useState(
    announcement?.effectiveDate ?? '',
  )
  const [expiresAt, setExpiresAt] = useState(announcement?.expiresAt ?? '')
  const [scheduledFor, setScheduledFor] = useState(
    announcement?.scheduledFor
      ? new Date(announcement.scheduledFor).toISOString().slice(0, 16)
      : '',
  )
  const [scheduleError, setScheduleError] = useState<string | null>(null)
  const [publishFeedback, setPublishFeedback] = useState<
    { type: 'success' | 'error'; message: string } | null
  >(null)

  if (!announcement) {
    return (
      <Card>
        <CardContent className="p-8 text-center space-y-4">
          <h1 className="text-lg font-semibold text-foreground">
            No announcement selected
          </h1>
          <p className="text-sm text-muted-foreground max-w-md mx-auto">
            Create a new announcement or open a previous one from Community
            Updates or History to review, publish, and share its translations.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-1">
            <Button onClick={onCreateNew}>
              <FilePlus2 className="h-4 w-4" />
              Create New Announcement
            </Button>
            <Button variant="outline" onClick={onBackToHistory}>
              Open History
            </Button>
          </div>
        </CardContent>
      </Card>
    )
  }

  const sourceMeta = LANGUAGE_MAP[announcement.sourceLanguage]
  const statusMeta = getAnnouncementStatusMeta(announcement.status)
  const sourceCombined = `${announcement.title}\n\n${announcement.message}`
  const isLiveInChatbot = isAnnouncementActiveForChatbot(announcement)

  const handleShareToChatbot = (): boolean => {
    setShowScheduler(false)
    setScheduleError(null)

    const trimmedExpiry = expiresAt.trim() || undefined
    if (trimmedExpiry && isUpdateExpired(trimmedExpiry)) {
      setPublishFeedback({
        type: 'error',
        message:
          'The expiry date is in the past. Clear or extend "Expires After" before sharing to the chatbot.',
      })
      return false
    }

    const saved = onUpdateAnnouncementStatus(announcement.id, 'published', {
      effectiveDate: effectiveDate.trim() || undefined,
      expiresAt: trimmedExpiry,
      scheduledFor: undefined,
    })

    if (saved) {
      setPublishFeedback({
        type: 'success',
        message:
          'Announcement published and shared to the public chatbot conversation feed.',
      })
    } else {
      setPublishFeedback({
        type: 'error',
        message:
          'Could not save this announcement to browser storage. Please check browser storage permissions and try again.',
      })
    }
    return saved
  }

  const handleSaveSchedule = () => {
    if (!scheduledFor) {
      setScheduleError('Please choose a future publication date and time.')
      return
    }
    const parsed = new Date(scheduledFor)
    if (Number.isNaN(parsed.getTime()) || parsed.getTime() <= Date.now()) {
      setScheduleError('Scheduled publication time must be in the future.')
      return
    }
    setScheduleError(null)
    setShowScheduler(false)
    const saved = onUpdateAnnouncementStatus(announcement.id, 'scheduled', {
      scheduledFor: parsed.toISOString(),
      effectiveDate: effectiveDate.trim() || undefined,
      expiresAt: expiresAt.trim() || undefined,
    })
    if (saved) {
      setPublishFeedback({
        type: 'success',
        message: `Scheduled for ${formatDisplayDate(parsed.toISOString())} — hidden from the public chatbot until published.`,
      })
    } else {
      setPublishFeedback({
        type: 'error',
        message: 'Could not save the scheduled status. Please try again.',
      })
    }
  }

  return (
    <div className="space-y-6">
      {/* Top Bar */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-2 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onBackToHistory}
              className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Community Updates &amp; History
            </button>
            <span className="text-muted-foreground/60">·</span>
            <Badge variant={statusMeta.variant}>{statusMeta.label}</Badge>
            <Badge variant="default">{announcement.category}</Badge>
            <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
              <Clock className="h-3.5 w-3.5" />
              {formatDisplayDate(announcement.createdAt)}
            </span>
          </div>

          <h1 className="text-2xl font-bold tracking-[-0.02em] text-foreground break-words">
            {announcement.title}
          </h1>

          <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
            <span>Original language: {sourceMeta.name}</span>
            <span>·</span>
            <span className="inline-flex items-center gap-1 font-medium text-success">
              <CheckCircle2 className="h-3.5 w-3.5" />
              {justSaved
                ? 'Saved as Draft — review translations below, then click Share to Chatbot'
                : 'Saved automatically — any edits sync immediately'}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => onEditOriginal(announcement)}
          >
            <PenLine className="h-4 w-4" />
            Edit Original
          </Button>
          <Button type="button" size="sm" onClick={onCreateNew}>
            <FilePlus2 className="h-4 w-4" />
            New Announcement
          </Button>
        </div>
      </div>

      {/* Community Chatbot Publication Controls */}
      <Card
        className={cn(
          isLiveInChatbot
            ? 'border-chat-broadcast-border border-l-4 border-l-primary'
            : 'border-border',
        )}
      >
        <CardContent className="p-5 space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <Megaphone className="h-4 w-4 text-primary" />
                <h2 className="text-sm font-bold text-foreground">
                  Share to Community Chatbot
                </h2>
                <Badge variant={statusMeta.variant} className="text-[11px]">
                  {statusMeta.label}
                </Badge>
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed max-w-xl">
                {isLiveInChatbot
                  ? 'This announcement and all reviewed translations are live as an official organisation message inside the public chatbot conversation. Any edits below update the broadcast automatically.'
                  : announcement.status === 'scheduled' &&
                      announcement.scheduledFor
                    ? `Scheduled for ${formatDisplayDate(announcement.scheduledFor)} — hidden from the public chatbot until published.`
                    : 'Draft announcements stay private until shared. Clicking Share to Chatbot publishes this announcement into the public chatbot conversation feed.'}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {!isLiveInChatbot ? (
                <>
                  <Button size="sm" onClick={handleShareToChatbot}>
                    <Megaphone className="h-3.5 w-3.5" />
                    Share to Chatbot
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setShowScheduler((prev) => !prev)}
                  >
                    <CalendarClock className="h-3.5 w-3.5" />
                    Schedule
                  </Button>
                </>
              ) : (
                <>
                  <Button size="sm" onClick={onOpenPublicChatbot}>
                    Open Public Chatbot
                    <ExternalLink className="h-3.5 w-3.5" />
                  </Button>
                  <Button size="sm" variant="outline" onClick={onGoToChatbot}>
                    Preview in Studio
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      const ok = onUpdateAnnouncementStatus(
                        announcement.id,
                        'withdrawn',
                      )
                      if (ok) {
                        setPublishFeedback({
                          type: 'success',
                          message:
                            'Announcement withdrawn and removed from the active chatbot feed.',
                        })
                      }
                    }}
                  >
                    <EyeOff className="h-3.5 w-3.5" />
                    Withdraw
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => {
                      const ok = onUpdateAnnouncementStatus(
                        announcement.id,
                        'archived',
                      )
                      if (ok) {
                        setPublishFeedback({
                          type: 'success',
                          message:
                            'Announcement archived and removed from the active chatbot feed.',
                        })
                      }
                    }}
                  >
                    <Archive className="h-3.5 w-3.5" />
                    Archive
                  </Button>
                </>
              )}
            </div>
          </div>

          {publishFeedback && (
            <div
              role={publishFeedback.type === 'error' ? 'alert' : 'status'}
              className={cn(
                'flex flex-wrap items-center justify-between gap-2 rounded-md border px-3.5 py-2.5 text-xs',
                publishFeedback.type === 'success'
                  ? 'border-success-border bg-success-bg text-success'
                  : 'border-destructive-border bg-destructive-bg text-destructive',
              )}
            >
              <span className="font-medium">{publishFeedback.message}</span>
              {publishFeedback.type === 'success' && isLiveInChatbot && (
                <button
                  type="button"
                  onClick={onOpenPublicChatbot}
                  className="inline-flex items-center gap-1 font-semibold underline hover:no-underline"
                >
                  View in Public Chatbot
                  <ExternalLink className="h-3 w-3" />
                </button>
              )}
            </div>
          )}

          {/* Optional Event/Effective Date & Expiry */}
          <div className="grid gap-3 sm:grid-cols-2 border-t border-border/80 pt-3.5">
            <div className="space-y-1">
              <Label htmlFor="ann-effective-date" className="text-xs">
                Event / Effective Date (Optional)
              </Label>
              <Input
                id="ann-effective-date"
                type="date"
                value={effectiveDate}
                onChange={(e) => setEffectiveDate(e.target.value)}
                className="h-9 text-xs"
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="ann-expiry-date" className="text-xs">
                Expires After (Optional — auto-hides past events)
              </Label>
              <Input
                id="ann-expiry-date"
                type="date"
                value={expiresAt}
                onChange={(e) => setExpiresAt(e.target.value)}
                className="h-9 text-xs"
              />
            </div>
          </div>

          {showScheduler && (
            <div className="rounded-md border border-border bg-surface-subtle p-3.5 space-y-2.5">
              <Label htmlFor="ann-schedule-dt" className="text-xs">
                Future Publication Date &amp; Time
              </Label>
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                <input
                  id="ann-schedule-dt"
                  type="datetime-local"
                  value={scheduledFor}
                  onChange={(e) => {
                    setScheduledFor(e.target.value)
                    setScheduleError(null)
                  }}
                  className="h-9 rounded-md border border-input bg-background px-3 text-sm text-foreground focus:border-primary focus:outline-none"
                />
                <Button size="sm" onClick={handleSaveSchedule}>
                  Save Scheduled Status
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => setShowScheduler(false)}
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
                Scheduled items stay hidden from the chatbot. Reliable unattended
                background publishing requires server-side database storage and a
                scheduled backend job (not simulated via browser timers in this
                prototype).
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Required AI Review Notice */}
      <Alert variant="warning" role="note">
        <AlertTriangle className="h-5 w-5 shrink-0 mt-0.5" />
        <div className="space-y-0.5">
          <p className="font-semibold">
            AI-generated translations should be reviewed before sharing.
          </p>
          <p className="text-xs leading-relaxed opacity-95">
            Each card runs an automatic factual check for dates, times, phone
            numbers, amounts, and links — please still read each message before
            sharing to your Community Chatbot.
          </p>
        </div>
      </Alert>

      {/* Collapsible Original Message Reference */}
      <Card>
        <button
          type="button"
          onClick={() => setShowOriginal((prev) => !prev)}
          aria-expanded={showOriginal}
          className="flex w-full items-center justify-between px-5 py-3.5 text-left hover:bg-muted/40 transition-colors rounded-lg"
        >
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm font-semibold text-foreground">
              Original Announcement ({sourceMeta.name})
            </span>
            <span className="text-xs text-muted-foreground">
              Compare factual details against your translations
            </span>
          </div>
          {showOriginal ? (
            <ChevronUp className="h-4 w-4 text-muted-foreground shrink-0" />
          ) : (
            <ChevronDown className="h-4 w-4 text-muted-foreground shrink-0" />
          )}
        </button>

        {showOriginal && (
          <CardContent className="border-t border-border pt-4">
            <p className="text-sm font-semibold text-foreground mb-1.5">
              {announcement.title}
            </p>
            <p
              lang={announcement.sourceLanguage}
              className={cn(
                'whitespace-pre-wrap text-sm text-foreground/90 leading-relaxed',
                sourceMeta.scriptClass,
              )}
            >
              {announcement.message}
            </p>
          </CardContent>
        )}
      </Card>

      {/* Quick Language Jump Bar */}
      {announcement.translations.length > 1 && (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-muted-foreground">
            Jump to language:
          </span>
          {announcement.translations.map((tr) => {
            const meta = LANGUAGE_MAP[tr.language]
            return (
              <a
                key={tr.language}
                href={`#lang-card-${tr.language}`}
                className="inline-flex items-center gap-1.5 rounded-md border border-border bg-card px-3 py-1 text-xs font-semibold text-foreground hover:border-primary/45 hover:bg-primary-soft/40 transition-colors"
              >
                <span>{meta.name}</span>
                {meta.nativeName !== meta.name && (
                  <span className={cn('text-primary', meta.scriptClass)}>
                    {meta.nativeName}
                  </span>
                )}
              </a>
            )
          })}
        </div>
      )}

      {/* Language Preview Cards */}
      <section aria-label="Generated translations" className="space-y-5">
        {announcement.translations.map((item) => (
          <div
            key={item.language}
            id={`lang-card-${item.language}`}
            className="scroll-mt-20"
          >
            <TranslationCard
              translation={item}
              sourceText={sourceCombined}
              sourceLanguage={announcement.sourceLanguage}
              category={announcement.category}
              effectiveDate={effectiveDate.trim() || announcement.effectiveDate}
              protectedTerms={protectedTerms}
              organisationName={organisationName}
              isSharedToChatbot={isLiveInChatbot}
              onShareToChatbot={handleShareToChatbot}
              onOpenChatbot={onOpenPublicChatbot}
              onChangeText={(lang, nextText) =>
                onUpdateTranslation(announcement.id, lang, nextText)
              }
              onResetText={(lang) => onResetTranslation(announcement.id, lang)}
            />
          </div>
        ))}
      </section>
    </div>
  )
}
