import type { AssistantConfig, KnowledgeEntry } from '@shared/assistantTypes'
import {
  ArrowRight,
  BookOpen,
  Bot,
  Clock,
  ExternalLink,
  FilePlus2,
  FileText,
  Globe2,
  Languages,
  MapPin,
  MessageSquareText,
} from 'lucide-react'
import {
  DemoControlBanner,
  type DemoLoadMode,
} from '@/components/DemoControlBanner'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { LANGUAGE_MAP, SUPPORTED_LANGUAGES } from '@/lib/constants'
import { HOPE_FOUNDATION_META, isDemoEntryId } from '@/lib/demo/hopeFoundation'
import { formatShortDate } from '@/lib/share'
import { isAnnouncementActiveForChatbot } from '@/lib/updates'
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
  const recentAnnouncements = announcements.slice(0, 4)
  const liveUpdatesCount = announcements.filter((a) =>
    isAnnouncementActiveForChatbot(a),
  ).length
  const publishedEntries = knowledgeEntries.filter(
    (e) => e.status === 'published',
  )
  const draftCount = knowledgeEntries.length - publishedEntries.length
  const hasHopeDemo = knowledgeEntries.some((e) => isDemoEntryId(e.id))

  const displayOrg =
    organisationName.trim() || assistantConfig.organisationName.trim()

  return (
    <div className="space-y-7">
      {/* Organisation Hero Banner */}
      <section className="rounded-lg border border-border bg-card p-6 sm:p-8 shadow-[0_1px_3px_rgba(28,36,32,0.07),0_1px_2px_rgba(28,36,32,0.04)]">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl space-y-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="default">
                Multilingual Nonprofit Communication Platform
              </Badge>
              {hasHopeDemo && (
                <Badge variant="teal" className="text-[11px]">
                  <MapPin className="h-3 w-3" />
                  {HOPE_FOUNDATION_META.location} · Fictional Demo
                </Badge>
              )}
            </div>
            <h1 className="text-2xl font-bold tracking-[-0.02em] text-foreground sm:text-[28px] leading-tight">
              {displayOrg ? displayOrg : 'Welcome to BhashaBridge'}
            </h1>
            <p className="text-[15px] text-muted-foreground leading-relaxed">
              {hasHopeDemo
                ? HOPE_FOUNDATION_META.mission
                : 'Help your organisation communicate clearly with communities — create reliable multilingual announcements, broadcast them into your Community Chatbot, and run a grounded AI assistant in English, Hindi, and Bengali.'}
            </p>
          </div>

          <div className="flex flex-col gap-2.5 sm:flex-row lg:flex-col shrink-0">
            <Button
              size="lg"
              onClick={() => onNavigate('compose')}
              className="w-full sm:w-auto"
            >
              <FilePlus2 className="h-5 w-5" />
              Create Announcement
            </Button>
            <Button
              variant="outline"
              size="default"
              onClick={() => onNavigate('chat-preview')}
              className="w-full sm:w-auto"
            >
              <MessageSquareText className="h-4 w-4 text-primary" />
              Preview AI Assistant
            </Button>
          </div>
        </div>
      </section>

      {/* Safe Demo Organisation Banner */}
      <DemoControlBanner
        entries={knowledgeEntries}
        onLoadDemo={onLoadHopeDemo}
      />

      {/* Two Core Product Capabilities */}
      <section
        aria-label="Core platform modules"
        className="grid gap-5 md:grid-cols-2"
      >
        {/* Communication Studio */}
        <Card className="flex flex-col justify-between">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between gap-2">
              <Badge variant="default">Communication Studio</Badge>
              <div className="flex h-9 w-9 items-center justify-center rounded-md bg-primary-soft text-primary">
                <FileText className="h-4 w-4" />
              </div>
            </div>
            <CardTitle className="pt-2 text-lg">
              Multilingual Announcements
            </CardTitle>
            <CardDescription>
              Draft once in plain language, generate clear English, Hindi, and
              Bengali versions with automatic factual verification, and share
              directly into your Community Chatbot.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-2.5">
              <div className="rounded-md border border-border bg-surface-subtle px-3.5 py-2.5">
                <div className="text-[11px] font-medium text-muted-foreground">
                  Live in Assistant
                </div>
                <div className="mt-0.5 text-xl font-bold text-primary tabular-nums">
                  {liveUpdatesCount}
                </div>
              </div>
              <div className="rounded-md border border-border bg-surface-subtle px-3.5 py-2.5">
                <div className="text-[11px] font-medium text-muted-foreground">
                  Total Notices
                </div>
                <div className="mt-0.5 text-xl font-bold text-foreground tabular-nums">
                  {announcements.length}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <Button size="sm" onClick={() => onNavigate('updates')}>
                Community Updates
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => onNavigate('compose')}
              >
                <FilePlus2 className="h-4 w-4" />
                New Notice
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Community Assistant */}
        <Card className="flex flex-col justify-between border-t-2 border-t-primary">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Badge variant="teal">Community Assistant</Badge>
                <Badge
                  variant={assistantConfig.enabled ? 'success' : 'secondary'}
                >
                  {assistantConfig.enabled ? 'Active' : 'Paused'}
                </Badge>
              </div>
              <div className="flex h-9 w-9 items-center justify-center rounded-md bg-primary text-primary-foreground">
                <Bot className="h-4 w-4" />
              </div>
            </div>
            <CardTitle className="pt-2 text-lg">
              {assistantConfig.name}
            </CardTitle>
            <CardDescription>
              Interactive multilingual Q&amp;A grounded strictly in your
              published programme knowledge base — never invents missing fees or
              rules.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-2.5">
              <div className="rounded-md border border-border bg-surface-subtle px-3.5 py-2.5">
                <div className="text-[11px] font-medium text-muted-foreground">
                  Published Knowledge
                </div>
                <div className="mt-0.5 text-xl font-bold text-primary tabular-nums">
                  {publishedEntries.length}
                </div>
              </div>
              <div className="rounded-md border border-border bg-surface-subtle px-3.5 py-2.5">
                <div className="text-[11px] font-medium text-muted-foreground">
                  Internal Drafts
                </div>
                <div className="mt-0.5 text-xl font-bold text-foreground tabular-nums">
                  {draftCount}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <Button size="sm" onClick={() => onNavigate('chat-preview')}>
                <MessageSquareText className="h-4 w-4" />
                Chat Preview
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => onNavigate('knowledge')}
                className="bg-card"
              >
                <BookOpen className="h-4 w-4" />
                Knowledge Base
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={onOpenPublicView}
                className="text-primary hover:text-primary"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                Public /chat
              </Button>
            </div>
          </CardContent>
        </Card>
      </section>

      {/* Supported Scripts Strip */}
      <Card>
        <CardContent className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2.5 text-sm">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-teal-soft text-teal">
              <Globe2 className="h-4 w-4" />
            </div>
            <span className="font-semibold text-foreground">
              Supported Community Languages
            </span>
          </div>
          <div className="flex flex-wrap gap-2">
            {SUPPORTED_LANGUAGES.map((lang) => (
              <Badge key={lang.code} variant="secondary" className="font-medium">
                <span>{lang.name}</span>
                {lang.nativeName !== lang.name && (
                  <span className={`ml-1 ${lang.scriptClass}`}>
                    ({lang.nativeName})
                  </span>
                )}
              </Badge>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Recent Announcements */}
      <section aria-labelledby="recent-heading" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2
              id="recent-heading"
              className="text-lg font-semibold tracking-[-0.01em] text-foreground"
            >
              Recent Announcements
            </h2>
            <p className="text-sm text-muted-foreground">
              Reopen any announcement to review factual checks, edit wording, or
              share to the Community Chatbot.
            </p>
          </div>
          {announcements.length > 0 && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onNavigate('history')}
              className="text-primary hover:text-primary"
            >
              View all history
              <ArrowRight className="h-4 w-4" />
            </Button>
          )}
        </div>

        {recentAnnouncements.length === 0 ? (
          <Card>
            <CardContent className="p-6 sm:p-8">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="max-w-lg space-y-1.5">
                  <div className="flex items-center gap-2 text-primary">
                    <Languages className="h-5 w-5" />
                    <h3 className="text-base font-semibold text-foreground">
                      No announcements created yet
                    </h3>
                  </div>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    Open the Composer to draft a notice or load Hope
                    Foundation’s Free Education Awareness Camp sample in one
                    click.
                  </p>
                </div>
                <Button
                  onClick={() => onNavigate('compose')}
                  className="shrink-0"
                >
                  <FilePlus2 className="h-4 w-4" />
                  Create First Announcement
                </Button>
              </div>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-3">
            {recentAnnouncements.map((item) => (
              <Card
                key={item.id}
                className="transition-colors hover:border-primary/40"
              >
                <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant="default">{item.category}</Badge>
                      <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                        <Clock className="h-3.5 w-3.5" />
                        {formatShortDate(item.createdAt)}
                      </span>
                    </div>
                    <h3 className="text-base font-semibold text-foreground truncate">
                      {item.title}
                    </h3>
                    <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                      <span className="text-xs text-muted-foreground">
                        Languages:
                      </span>
                      {item.translations.map((tr) => {
                        const meta = LANGUAGE_MAP[tr.language]
                        return (
                          <Badge
                            key={tr.language}
                            variant="secondary"
                            className="text-[11.5px] font-medium"
                          >
                            {meta.name}
                          </Badge>
                        )
                      })}
                    </div>
                  </div>
                  <div className="shrink-0">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => onOpenAnnouncement(item)}
                      className="w-full sm:w-auto"
                    >
                      Open Translations
                      <ArrowRight className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
