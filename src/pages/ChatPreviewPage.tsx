import type {
  AssistantConfig,
  KnowledgeEntry,
  PublishedCommunityUpdate,
} from '@shared/assistantTypes'
import {
  AlertTriangle,
  BookOpen,
  ExternalLink,
  Megaphone,
  MessageCircle,
  Settings2,
} from 'lucide-react'
import { AssistantChat } from '@/components/AssistantChat'
import {
  DemoControlBanner,
  type DemoLoadMode,
} from '@/components/DemoControlBanner'
import { Alert } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'

interface ChatPreviewPageProps {
  config: AssistantConfig
  entries: KnowledgeEntry[]
  communityUpdates: PublishedCommunityUpdate[]
  onGoToKnowledgeBase: () => void
  onGoToUpdates: () => void
  onGoToAssistantSettings: () => void
  onOpenPublicView: () => void
  onLoadHopeDemo: (mode: DemoLoadMode) => void
}

export function ChatPreviewPage({
  config,
  entries,
  communityUpdates,
  onGoToKnowledgeBase,
  onGoToUpdates,
  onGoToAssistantSettings,
  onOpenPublicView,
  onLoadHopeDemo,
}: ChatPreviewPageProps) {
  const publishedEntries = entries.filter((e) => e.status === 'published')
  const draftCount = entries.filter((e) => e.status === 'draft').length

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1.5">
          <h1 className="type-page-title text-[28px] sm:text-[32px] text-foreground">
            WhatsApp Chatbot Preview
          </h1>
          <p className="text-[13.5px] text-muted-foreground max-w-2xl">
            Test live Gemini-powered multilingual WhatsApp Chatbot conversations
            grounded in your published Knowledge Base and active Community
            Updates.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <Button variant="outline" size="sm" onClick={onGoToAssistantSettings}>
            <Settings2 className="h-3.5 w-3.5" />
            Configure
          </Button>
          <Button size="sm" onClick={onOpenPublicView}>
            Open Public /chat
            <ExternalLink className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>

      {publishedEntries.length === 0 && communityUpdates.length === 0 && (
        <>
          <Alert variant="warning">
            <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
            <div className="space-y-0.5">
              <p className="font-semibold">
                No published knowledge or community updates yet
              </p>
              <p className="text-[12.5px]">
                The assistant safely refuses unknown questions until you publish
                programme entries or load the Hope Foundation demo below.
              </p>
            </div>
          </Alert>
          <DemoControlBanner
            entries={entries}
            onLoadDemo={onLoadHopeDemo}
            compact
          />
        </>
      )}

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_280px] items-start">
        <AssistantChat
          config={config}
          publishedEntries={publishedEntries}
          communityUpdates={communityUpdates}
        />

        {/* Grounding Inspector Rail */}
        <aside className="rounded-[14px] border border-chat-broadcast-border/80 bg-card shadow-[0_1px_3px_rgba(28,36,30,0.06)] divide-y divide-border overflow-hidden lg:sticky lg:top-[72px]">
          <div className="bg-primary-soft/65 px-4 py-2.5">
            <p className="text-[12px] font-semibold text-primary">
              Active Grounding Context
            </p>
          </div>
          <div className="p-4 space-y-1.5 text-[12.5px]">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">
                  Published programmes
                </span>
                <span className="font-semibold text-foreground tabular-nums">
                  {publishedEntries.length}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Live broadcasts</span>
                <span className="font-semibold text-primary tabular-nums">
                  {communityUpdates.length}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Drafts excluded</span>
                <span className="font-medium text-subtle-foreground tabular-nums">
                  {draftCount}
                </span>
              </div>
          </div>

          {communityUpdates.length > 0 && (
            <div className="p-4 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-foreground">
                  <Megaphone className="h-3.5 w-3.5 text-primary" />
                  Live Broadcasts
                </span>
                <button
                  type="button"
                  onClick={onGoToUpdates}
                  className="text-[11.5px] font-medium text-primary hover:underline"
                >
                  Manage
                </button>
              </div>
              <ul className="space-y-1 text-[12px] text-muted-foreground">
                {communityUpdates.map((u) => (
                  <li key={u.id} className="truncate">
                    · {u.title}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {publishedEntries.length > 0 && (
            <div className="p-4 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-foreground">
                  <BookOpen className="h-3.5 w-3.5 text-primary" />
                  Knowledge Sources
                </span>
                <button
                  type="button"
                  onClick={onGoToKnowledgeBase}
                  className="text-[11.5px] font-medium text-primary hover:underline"
                >
                  Edit
                </button>
              </div>
              <ul className="space-y-1 text-[12px] text-muted-foreground">
                {publishedEntries.map((entry) => (
                  <li key={entry.id} className="truncate">
                    · {entry.title}
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="p-4 space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-foreground">
                <MessageCircle className="h-3.5 w-3.5 text-whatsapp" />
                WhatsApp Channel
              </span>
              <span className="text-[10.5px] font-medium text-subtle-foreground">
                Planned
              </span>
            </div>
            <p className="text-[11.5px] text-muted-foreground leading-relaxed">
              Future release: connect a WhatsApp Business number to reuse this
              same <code>/api/chat</code> engine and approved sources.
            </p>
          </div>
        </aside>
      </div>
    </div>
  )
}
