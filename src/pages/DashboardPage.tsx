import type { AssistantConfig, KnowledgeEntry } from '@shared/assistantTypes'
import {
  ArrowRight,
  BookOpen,
  Bot,
  ChevronRight,
  ExternalLink,
  Megaphone,
  MessageSquareText,
  PenSquare,
  Settings2,
} from 'lucide-react'
import { BhashaMascot } from '@/components/BhashaMascot'
import { ChitthiDashboardGreeting } from '@/components/ChitthiDashboardGreeting'
import {
  DemoControlBanner,
  type DemoLoadMode,
} from '@/components/DemoControlBanner'
import { Button } from '@/components/ui/button'
import { LANGUAGE_MAP, SUPPORTED_LANGUAGES } from '@/lib/constants'
import { HOPE_FOUNDATION_META, isDemoEntryId } from '@/lib/demo/hopeFoundation'
import { formatShortDate } from '@/lib/share'
import {
  getAnnouncementStatusMeta,
  isAnnouncementActiveForChatbot,
} from '@/lib/updates'
import { cn } from '@/lib/utils'
import type { Announcement, AppPage } from '@/types/announcement'

interface DashboardPageProps {
  announcements: Announcement[]
  organisationName: string
  assistantConfig: AssistantConfig
  knowledgeEntries: KnowledgeEntry[]
  onNavigate: (page: AppPage) => void
  onOpenAnnouncement: (announcement: Announcement) => void
  onOpenPublicView: () => void
  onLoadHopeDemo: (mode: DemoLoadMode) => void
}

function getStatusDotColor(status: Announcement['status'], isLive: boolean) {
  if (isLive) return 'bg-success'
  if (status === 'scheduled') return 'bg-teal'
  if (status === 'draft') return 'bg-warning-text'
  return 'bg-subtle-foreground'
}

export function DashboardPage({
  announcements,
  organisationName,
  assistantConfig,
  knowledgeEntries,
  onNavigate,
  onOpenAnnouncement,
  onOpenPublicView,
  onLoadHopeDemo,
}: DashboardPageProps) {
  const recentAnnouncements = announcements.slice(0, 6)
  const liveUpdatesCount = announcements.filter((a) =>
    isAnnouncementActiveForChatbot(a),
  ).length
  const publishedEntries = knowledgeEntries.filter(
    (e) => e.status === 'published',
  )
  const draftCount = knowledgeEntries.length - publishedEntries.length
  const hasHopeDemo = knowledgeEntries.some((e) => isDemoEntryId(e.id))

  const displayOrg =
    organisationName.trim() ||
    assistantConfig.organisationName.trim() ||
    'BhashaBridge Workspace'

  const metrics = [
    {
      label: 'Live in WhatsApp Chatbot',
      value: liveUpdatesCount,
      sub: 'Active broadcasts',
      onClick: () => onNavigate('updates'),
    },
    {
      label: 'Total Announcements',
      value: announcements.length,
      sub: 'Drafts & published',
      onClick: () => onNavigate('history'),
    },
    {
      label: 'Published Knowledge',
      value: publishedEntries.length,
      sub: 'Approved programmes',
      onClick: () => onNavigate('knowledge'),
    },
    {
      label: 'Internal Drafts',
      value: draftCount,
      sub: 'Hidden from visitors',
      onClick: () => onNavigate('knowledge'),
    },
  ]

  return (
    <div className="space-y-6 pb-12">
      {/* Bold Display Workspace Header (clean — Chitthi greets via walk-by below) */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1.5 min-w-0">
          <div className="flex flex-wrap items-center gap-2 text-[12px] font-medium text-muted-foreground">
            <span>Workspace Overview</span>
            {hasHopeDemo && (
              <>
                <span className="text-subtle-foreground">·</span>
                <span>{HOPE_FOUNDATION_META.location}</span>
              </>
            )}
          </div>
          <h1 className="type-hero text-[32px] sm:text-[38px] text-foreground truncate">
            {displayOrg}
          </h1>
          <p className="text-[13.5px] text-muted-foreground max-w-2xl leading-relaxed">
            {hasHopeDemo
              ? HOPE_FOUNDATION_META.mission
              : 'Prepare clear multilingual announcements, broadcast them into your WhatsApp Chatbot, and manage verified programme answers.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <Button
            variant="outline"
            size="default"
            onClick={() => onNavigate('chat-preview')}
          >
            <MessageSquareText className="h-3.5 w-3.5 text-primary" />
            Preview Assistant
          </Button>
          <Button size="default" onClick={() => onNavigate('compose')}>
            <PenSquare className="h-3.5 w-3.5" />
            New Announcement
          </Button>
        </div>
      </div>

      {/* Quiet Demo Workspace Strip */}
      <DemoControlBanner
        entries={knowledgeEntries}
        onLoadDemo={onLoadHopeDemo}
      />

      {/* Unified 4-Column Metrics Bar */}
      <section
        aria-label="Workspace summary"
        data-chitti-anchor="metrics-card"
        className="grid grid-cols-2 md:grid-cols-4 rounded-[14px] border border-border bg-card divide-y md:divide-y-0 md:divide-x divide-border shadow-[0_1px_3px_rgba(28,36,30,0.06)] overflow-hidden"
      >
        {metrics.map((metric) => (
          <button
            key={metric.label}
            type="button"
            onClick={metric.onClick}
            className="flex flex-col items-start px-5 py-4 text-left transition-colors duration-150 hover:bg-sage-50/75"
          >
            <span className="text-[12px] font-medium text-muted-foreground">
              {metric.label}
            </span>
            <span className="mt-1.5 text-[24px] font-semibold tracking-[-0.03em] text-foreground tabular-nums leading-none">
              {metric.value}
            </span>
            <span className="mt-1.5 text-[11.5px] text-subtle-foreground">
              {metric.sub}
            </span>
          </button>
        ))}
      </section>

      {/* Main 2-Column Workspace Grid */}
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)] items-start">
        {/* Left: Recent Announcements Hairline List */}
        <section aria-labelledby="recent-heading" className="min-w-0">
          <div className="rounded-[14px] border border-chat-broadcast-border/80 bg-card shadow-[0_1px_3px_rgba(28,36,30,0.06)] overflow-hidden">
            <div className="flex items-center justify-between gap-2 border-b border-sage-border/70 bg-primary-soft/65 px-4 py-2.5">
              <h2
                id="recent-heading"
                className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-primary"
              >
                <Megaphone className="h-3.5 w-3.5 shrink-0" />
                Recent Announcements
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('updates')}
                className="inline-flex items-center gap-1 text-[12px] font-medium text-primary hover:underline"
              >
                View all updates
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
            {recentAnnouncements.length === 0 ? (
              <div className="px-6 py-10 text-center space-y-3">
                <div className="mx-auto flex justify-center">
                  <BhashaMascot character="chitthi" mood="idle" size={68} />
                </div>
                <div className="space-y-1 max-w-sm mx-auto">
                  <p className="text-[14px] font-medium text-foreground">
                    No announcements yet
                  </p>
                  <p className="text-[12.5px] text-muted-foreground leading-relaxed">
                    Draft an announcement once, review Hindi and Bengali
                    translations, and share it directly to your WhatsApp
                    Chatbot.
                  </p>
                </div>
                <Button
                  size="sm"
                  onClick={() => onNavigate('compose')}
                  className="mt-1"
                >
                  <PenSquare className="h-3.5 w-3.5" />
                  Create First Announcement
                </Button>
              </div>
            ) : (
              <ul className="divide-y divide-border">
                {recentAnnouncements.map((item) => {
                  const isLive = isAnnouncementActiveForChatbot(item)
                  const statusMeta = getAnnouncementStatusMeta(item.status)
                  const dotClass = getStatusDotColor(item.status, isLive)

                  return (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() => onOpenAnnouncement(item)}
                        className="group flex w-full items-center justify-between gap-4 px-4 py-3 text-left transition-colors duration-150 hover:bg-sage-50/65"
                      >
                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="flex items-center gap-2 min-w-0">
                            <span
                              className={cn(
                                'h-2 w-2 rounded-full shrink-0',
                                dotClass,
                              )}
                              title={statusMeta.label}
                            />
                            <span className="truncate text-[13.5px] font-medium text-foreground group-hover:text-primary transition-colors">
                              {item.title}
                            </span>
                          </div>
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 pl-4 text-[12px] text-muted-foreground">
                            <span>{item.category}</span>
                            <span className="text-subtle-foreground">·</span>
                            <span>
                              {isLive
                                ? 'Live in WhatsApp Chatbot'
                                : item.status === 'scheduled'
                                  ? 'Scheduled'
                                  : item.status === 'draft'
                                    ? 'Draft'
                                    : statusMeta.label}
                            </span>
                            <span className="text-subtle-foreground">·</span>
                            <span className="uppercase tracking-[0.02em] text-[11px] font-medium text-subtle-foreground">
                              {item.translations
                                .map((t) => t.language)
                                .join(' · ')}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <span className="hidden sm:inline text-[12px] text-subtle-foreground tabular-nums">
                            {formatShortDate(item.createdAt)}
                          </span>
                          <ChevronRight className="h-4 w-4 text-subtle-foreground group-hover:text-foreground transition-colors" />
                        </div>
                      </button>
                    </li>
                  )
                })}
              </ul>
            )}
          </div>
        </section>

        {/* Right: Community Assistant Panel */}
        <section aria-labelledby="assistant-panel-heading" className="min-w-0">
          <div className="rounded-[14px] border border-chat-broadcast-border/80 bg-card shadow-[0_1px_3px_rgba(28,36,30,0.06)] divide-y divide-border overflow-hidden">
            <div className="flex items-center justify-between gap-2 border-b border-sage-border/70 bg-primary-soft/65 px-4 py-2.5">
              <h2
                id="assistant-panel-heading"
                className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-primary"
              >
                <Bot className="h-3.5 w-3.5 shrink-0" />
                WhatsApp Chatbot Assistant
              </h2>
              <button
                type="button"
                onClick={onOpenPublicView}
                className="inline-flex items-center gap-1 text-[12px] font-medium text-primary hover:underline"
              >
                Open /chat
                <ExternalLink className="h-3 w-3" />
              </button>
            </div>
            {/* Identity & Status */}
            <div className="p-4 space-y-2.5">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[7px] bg-primary text-primary-foreground">
                    <Bot className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-[14px] font-semibold text-foreground leading-tight">
                      {assistantConfig.name}
                    </p>
                    <p className="text-[12px] text-muted-foreground mt-0.5">
                      WhatsApp Chatbot · Grounded AI
                    </p>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-[5px] border border-border bg-surface-subtle px-2 py-0.5 text-[11.5px] font-medium text-foreground shrink-0">
                  <span
                    className={cn(
                      'h-1.5 w-1.5 rounded-full',
                      assistantConfig.enabled
                        ? 'bg-success'
                        : 'bg-subtle-foreground',
                    )}
                  />
                  {assistantConfig.enabled ? 'Active' : 'Paused'}
                </span>
              </div>

              <p className="text-[12.5px] text-muted-foreground leading-relaxed">
                Answers community questions strictly from{' '}
                <strong className="font-medium text-foreground">
                  {publishedEntries.length} published programmes
                </strong>{' '}
                and{' '}
                <strong className="font-medium text-foreground">
                  {liveUpdatesCount} live broadcasts
                </strong>
                .
              </p>
            </div>

            {/* Clean Quick Navigation Rows */}
            <div className="divide-y divide-border">
              <button
                type="button"
                onClick={() => onNavigate('chat-preview')}
                className="flex w-full items-center justify-between px-4 py-2.5 text-[13px] font-medium text-foreground transition-colors duration-150 hover:bg-sage-50/65"
              >
                <span className="flex items-center gap-2.5">
                  <MessageSquareText className="h-4 w-4 text-primary" />
                  Test in WhatsApp Chatbot Preview
                </span>
                <ChevronRight className="h-4 w-4 text-subtle-foreground" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('knowledge')}
                className="flex w-full items-center justify-between px-4 py-2.5 text-[13px] font-medium text-foreground transition-colors duration-150 hover:bg-sage-50/65"
              >
                <span className="flex items-center gap-2.5">
                  <BookOpen className="h-4 w-4 text-primary" />
                  Manage Knowledge Base
                </span>
                <span className="flex items-center gap-1.5 text-[12px] text-muted-foreground tabular-nums">
                  {publishedEntries.length}
                  <ChevronRight className="h-4 w-4 text-subtle-foreground" />
                </span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('assistant')}
                className="flex w-full items-center justify-between px-4 py-2.5 text-[13px] font-medium text-foreground transition-colors duration-150 hover:bg-sage-50/65"
              >
                <span className="flex items-center gap-2.5">
                  <Settings2 className="h-4 w-4 text-primary" />
                  Assistant Setup &amp; Channels
                </span>
                <ChevronRight className="h-4 w-4 text-subtle-foreground" />
              </button>
            </div>

            {/* Supported Languages Footer */}
            <div className="bg-surface-subtle px-4 py-3 flex items-center justify-between gap-2 text-[12px]">
              <span className="text-muted-foreground font-medium">
                Supported scripts
              </span>
              <div className="flex items-center gap-2 text-foreground font-medium">
                {SUPPORTED_LANGUAGES.map((lang, idx) => (
                  <span key={lang.code} className="inline-flex items-center gap-2">
                    {idx > 0 && (
                      <span className="text-subtle-foreground">·</span>
                    )}
                    <span className={LANGUAGE_MAP[lang.code].scriptClass}>
                      {lang.nativeName}
                    </span>
                  </span>
                ))}
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* Dashboard-only one-shot walk-by greeting from Chitthi */}
      <ChitthiDashboardGreeting />
    </div>
  )
}
