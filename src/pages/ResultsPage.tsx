import { useState } from 'react'
import {
  AlertTriangle,
  Archive,
  ArrowLeft,
  CalendarClock,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  EyeOff,
  Megaphone,
  PenLine,
  PenSquare,
} from 'lucide-react'
import { BhashaMascot } from '@/components/BhashaMascot'
import { TranslationCard } from '@/components/TranslationCard'
import { Alert } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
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
  const [showPublishOptions, setShowPublishOptions] = useState(false)
  const [activeLangTab, setActiveLangTab] = useState<'all' | LanguageCode>('all')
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
      <div className="rounded-[14px] border border-border bg-card p-10 text-center space-y-3 shadow-[0_1px_3px_rgba(28,36,30,0.06)]">
        <h1 className="text-[16px] font-semibold text-foreground">
          No announcement selected
        </h1>
        <p className="text-[13px] text-muted-foreground max-w-md mx-auto">
          Create a new announcement or open an existing one from Community
          Updates to review translations and share to the WhatsApp Chatbot.
        </p>
        <div className="flex flex-wrap justify-center gap-2 pt-1">
          <Button size="sm" onClick={onCreateNew}>
            <PenSquare className="h-3.5 w-3.5" />
            New Announcement
          </Button>
          <Button variant="outline" size="sm" onClick={onBackToHistory}>
            Community Updates
          </Button>
        </div>
      </div>
    )
  }

  const sourceMeta = LANGUAGE_MAP[announcement.sourceLanguage]
  const statusMeta = getAnnouncementStatusMeta(announcement.status)
  const sourceCombined = `${announcement.title}\n\n${announcement.message}`
  const isLiveInChatbot = isAnnouncementActiveForChatbot(announcement)

  const visibleTranslations =
    activeLangTab === 'all'
      ? announcement.translations
      : announcement.translations.filter((t) => t.language === activeLangTab)

  const handleShareToChatbot = (): boolean => {
    setScheduleError(null)

    const trimmedExpiry = expiresAt.trim() || undefined
    if (trimmedExpiry && isUpdateExpired(trimmedExpiry)) {
      setPublishFeedback({
        type: 'error',
        message:
          'The expiry date is in the past. Clear or extend "Expires After" before sharing to the WhatsApp Chatbot.',
      })
      return false
    }

    const saved = onUpdateAnnouncementStatus(announcement.id, 'published', {
      effectiveDate: effectiveDate.trim() || undefined,
      expiresAt: trimmedExpiry,
      scheduledFor: undefined,
    })

    if (saved) {
      setShowPublishOptions(false)
      setPublishFeedback({
        type: 'success',
        message:
          'Announcement published and shared to the Public WhatsApp Chatbot conversation feed.',
      })
    } else {
      setPublishFeedback({
        type: 'error',
        message:
          'Could not save this announcement to browser storage. Please check storage permissions and try again.',
      })
    }
    return saved
  }

  const handleSaveSchedule = () => {
    if (!scheduledFor) {
      setScheduleError('Choose a future publication date and time.')
      return
    }
    const parsed = new Date(scheduledFor)
    if (Number.isNaN(parsed.getTime()) || parsed.getTime() <= Date.now()) {
      setScheduleError('Scheduled publication time must be in the future.')
      return
    }
    setScheduleError(null)
    const saved = onUpdateAnnouncementStatus(announcement.id, 'scheduled', {
      scheduledFor: parsed.toISOString(),
      effectiveDate: effectiveDate.trim() || undefined,
      expiresAt: expiresAt.trim() || undefined,
    })
    if (saved) {
      setShowPublishOptions(false)
      setPublishFeedback({
        type: 'success',
        message: `Scheduled for ${formatDisplayDate(parsed.toISOString())} — hidden from the Public WhatsApp Chatbot until published.`,
      })
    } else {
      setPublishFeedback({
        type: 'error',
        message: 'Could not save the scheduled status. Please try again.',
      })
    }
  }

  return (
    <div className="space-y-5">
      {/* Header Row */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-1.5 min-w-0">
          <button
            type="button"
            onClick={onBackToHistory}
            className="inline-flex items-center gap-1 text-[12px] font-medium text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Community Updates
          </button>

          <h1 className="type-page-title text-[26px] sm:text-[30px] text-foreground break-words">
            {announcement.title}
          </h1>

          <div className="flex flex-wrap items-center gap-2 text-[12px] text-muted-foreground">
            <span className="inline-flex items-center gap-1.5 font-medium text-foreground">
              <span
                className={cn(
                  'h-2 w-2 rounded-full',
                  isLiveInChatbot
                    ? 'bg-success'
                    : announcement.status === 'scheduled'
                      ? 'bg-teal'
                      : announcement.status === 'draft'
                        ? 'bg-warning-text'
                        : 'bg-subtle-foreground',
                )}
              />
              {statusMeta.label}
            </span>
            <span className="text-subtle-foreground">·</span>
            <span>{announcement.category}</span>
            <span className="text-subtle-foreground">·</span>
            <span>Source: {sourceMeta.name}</span>
            <span className="text-subtle-foreground">·</span>
            <span>{formatDisplayDate(announcement.createdAt)}</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => onEditOriginal(announcement)}
          >
            <PenLine className="h-3.5 w-3.5" />
            Edit Original
          </Button>
          {!isLiveInChatbot ? (
            <Button type="button" size="sm" onClick={handleShareToChatbot}>
              <Megaphone className="h-3.5 w-3.5" />
              Share to WhatsApp Chatbot
            </Button>
          ) : (
            <Button type="button" size="sm" onClick={onOpenPublicChatbot}>
              Open Public /chat
              <ExternalLink className="h-3.5 w-3.5" />
            </Button>
          )}
        </div>
      </div>

      {/* Unified Publication & Original Controls Strip */}
      <div className="rounded-[14px] border border-chat-broadcast-border/80 bg-card shadow-[0_1px_3px_rgba(28,36,30,0.06)] divide-y divide-border overflow-hidden">
        <div className="flex flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3 min-w-0">
            {justSaved && !isLiveInChatbot && (
              <BhashaMascot character="chitthi" mood="celebrate" size={42} />
            )}
            <p className="text-[12.5px] text-muted-foreground leading-relaxed">
              {isLiveInChatbot
                ? 'Live in your Public WhatsApp Chatbot as an official organisation message. Any edits below sync automatically.'
                : justSaved
                  ? 'Translations ready and saved as draft. Review factual checks below, then click Share to WhatsApp Chatbot.'
                  : announcement.status === 'scheduled' &&
                      announcement.scheduledFor
                    ? `Scheduled for ${formatDisplayDate(announcement.scheduledFor)} — hidden from visitors until published.`
                    : 'Draft — hidden from the Public WhatsApp Chatbot until you share it.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 shrink-0">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setShowOriginal((prev) => !prev)}
            >
              Original ({sourceMeta.name})
              {showOriginal ? (
                <ChevronUp className="h-3.5 w-3.5" />
              ) : (
                <ChevronDown className="h-3.5 w-3.5" />
              )}
            </Button>

            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setShowPublishOptions((prev) => !prev)}
            >
              <CalendarClock className="h-3.5 w-3.5" />
              Dates &amp; Schedule
            </Button>

            {isLiveInChatbot && (
              <>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={onGoToChatbot}
                >
                  Studio Preview
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    const ok = onUpdateAnnouncementStatus(
                      announcement.id,
                      'withdrawn',
                    )
                    if (ok) {
                      setPublishFeedback({
                        type: 'success',
                        message:
                          'Announcement withdrawn and removed from the active WhatsApp Chatbot feed.',
                      })
                    }
                  }}
                >
                  <EyeOff className="h-3.5 w-3.5" />
                  Withdraw
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    const ok = onUpdateAnnouncementStatus(
                      announcement.id,
                      'archived',
                    )
                    if (ok) {
                      setPublishFeedback({
                        type: 'success',
                        message:
                          'Announcement archived and removed from the active WhatsApp Chatbot feed.',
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

        {/* Collapsible Original Source Reference */}
        {showOriginal && (
          <div className="bg-surface-subtle px-4 py-3.5 space-y-1.5">
            <p className="text-[11.5px] font-medium uppercase tracking-[0.04em] text-subtle-foreground">
              Original Announcement ({sourceMeta.name})
            </p>
            <p className="text-[13.5px] font-semibold text-foreground">
              {announcement.title}
            </p>
            <p
              lang={announcement.sourceLanguage}
              className={cn(
                'whitespace-pre-wrap text-[13px] text-foreground/90 leading-relaxed',
                sourceMeta.scriptClass,
              )}
            >
              {announcement.message}
            </p>
          </div>
        )}

        {/* Collapsible Dates & Scheduling Panel */}
        {showPublishOptions && (
          <div className="bg-surface-subtle px-4 py-4 space-y-3.5">
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="space-y-1.5">
                <Label htmlFor="ann-effective-date">
                  Event / Effective Date
                </Label>
                <Input
                  id="ann-effective-date"
                  type="date"
                  value={effectiveDate}
                  onChange={(e) => setEffectiveDate(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="ann-expiry-date">Expires After</Label>
                <Input
                  id="ann-expiry-date"
                  type="date"
                  value={expiresAt}
                  onChange={(e) => setExpiresAt(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="ann-schedule-dt">
                  Schedule Publication (Optional)
                </Label>
                <input
                  id="ann-schedule-dt"
                  type="datetime-local"
                  value={scheduledFor}
                  onChange={(e) => {
                    setScheduledFor(e.target.value)
                    setScheduleError(null)
                  }}
                  className="flex h-9 w-full rounded-[6px] border border-input bg-card px-2.5 text-[13px] text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/12"
                />
              </div>
            </div>

            {scheduleError && (
              <p className="text-[12px] font-medium text-destructive">
                {scheduleError}
              </p>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <p className="text-[11.5px] text-muted-foreground">
                Scheduled items stay hidden from the WhatsApp Chatbot until published.
                Unattended release requires a server-side scheduler.
              </p>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleSaveSchedule}
                >
                  Save Schedule
                </Button>
                <Button size="sm" onClick={handleShareToChatbot}>
                  Save &amp; Share Now
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Save/Publish Feedback */}
      {publishFeedback && (
        <Alert
          variant={publishFeedback.type === 'success' ? 'success' : 'destructive'}
          role={publishFeedback.type === 'error' ? 'alert' : 'status'}
          className="items-center"
        >
          {publishFeedback.type === 'success' && isLiveInChatbot && (
            <BhashaMascot character="udaan" mood="celebrate" size={44} />
          )}
          <div className="flex flex-1 flex-wrap items-center justify-between gap-2">
            <span className="font-medium">{publishFeedback.message}</span>
            {publishFeedback.type === 'success' && isLiveInChatbot && (
              <button
                type="button"
                onClick={onOpenPublicChatbot}
                className="inline-flex items-center gap-1 text-[12.5px] font-semibold underline hover:no-underline"
              >
                View in Public WhatsApp Chatbot
                <ExternalLink className="h-3 w-3" />
              </button>
            )}
          </div>
        </Alert>
      )}

      {/* Compact AI Review Notice */}
      <Alert variant="warning" role="note">
        <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
        <p className="text-[12.5px]">
          <strong className="font-semibold">
            AI-generated translations should be reviewed before sharing.
          </strong>{' '}
          Automatic factual checks verify dates, times, amounts, and contacts —
          please still review wording before broadcasting.
        </p>
      </Alert>

      {/* Friendly Pill Language Filter Tabs */}
      {announcement.translations.length > 1 && (
        <div
          className="inline-flex flex-wrap items-center gap-1 rounded-full border border-border bg-card p-1 shadow-[0_1px_2px_rgba(28,36,30,0.04)]"
          role="tablist"
          aria-label="Filter translation language"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeLangTab === 'all'}
            onClick={() => setActiveLangTab('all')}
            className={cn(
              'rounded-full px-3 py-1 text-[12.5px] font-medium whitespace-nowrap transition-colors',
              activeLangTab === 'all'
                ? 'bg-primary-soft text-primary font-semibold'
                : 'text-muted-foreground hover:bg-surface-subtle hover:text-foreground',
            )}
          >
            All languages ({announcement.translations.length})
          </button>
          {announcement.translations.map((tr) => {
            const meta = LANGUAGE_MAP[tr.language]
            const active = activeLangTab === tr.language
            return (
              <button
                key={tr.language}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveLangTab(tr.language)}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[12.5px] font-medium whitespace-nowrap transition-colors',
                  active
                    ? 'bg-primary-soft text-primary font-semibold'
                    : 'text-muted-foreground hover:bg-surface-subtle hover:text-foreground',
                )}
              >
                <span>{meta.name}</span>
                {meta.nativeName !== meta.name && (
                  <span
                    className={cn(
                      'text-[12px] opacity-85',
                      meta.scriptClass,
                    )}
                  >
                    {meta.nativeName}
                  </span>
                )}
              </button>
            )
          })}
        </div>
      )}

      {/* Language Translation Cards */}
      <section aria-label="Generated translations" className="space-y-4">
        {visibleTranslations.map((item) => (
          <div key={item.language} id={`lang-card-${item.language}`}>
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
