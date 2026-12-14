import type {
  AssistantConfig,
  KnowledgeEntry,
  PublishedCommunityUpdate,
} from '@shared/assistantTypes'
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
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
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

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
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-[-0.02em] text-foreground">
            Chatbot Preview
          </h1>
          <p className="mt-1 text-[15px] text-muted-foreground max-w-2xl">
            Test real Gemini-powered multilingual conversations grounded in both
            your permanent Knowledge Base and your live published Community
            Updates.
          </p>
        </div>

        <div className="flex flex-wrap gap-2 shrink-0">
          <Button variant="outline" size="sm" onClick={onGoToAssistantSettings}>
            <Settings2 className="h-4 w-4" />
            Configure
          </Button>
          <Button size="sm" onClick={onOpenPublicView}>
            <ExternalLink className="h-4 w-4" />
            Open Public /chat View
          </Button>
        </div>
      </div>

      {publishedEntries.length === 0 && communityUpdates.length === 0 ? (
        <Alert variant="warning">
          <AlertTriangle className="h-5 w-5 shrink-0 mt-0.5" />
          <div className="flex-1 space-y-2">
            <p className="font-semibold">
              No published knowledge or community updates yet
            </p>
            <p className="text-xs leading-relaxed">
              The assistant will safely state that no approved information is
              available until you publish a knowledge entry or community
              announcement. Load the Hope Foundation (Kolkata) demo below to
              explore 5 comprehensive programmes and live announcements.
            </p>
          </div>
        </Alert>
      ) : null}

      <DemoControlBanner entries={entries} onLoadDemo={onLoadHopeDemo} compact />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_300px] lg:items-start">
        <AssistantChat
          config={config}
          publishedEntries={publishedEntries}
          communityUpdates={communityUpdates}
        />

        {/* Grounding & Channel Sidebar */}
        <aside className="space-y-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-primary" />
                Active Grounding Context
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-xs text-muted-foreground">
              <div className="flex items-center justify-between">
                <span>Published programmes</span>
                <Badge variant="success">{publishedEntries.length}</Badge>
              </div>
              <div className="flex items-center justify-between">
                <span>Live community updates</span>
                <Badge variant="teal">{communityUpdates.length}</Badge>
              </div>
              <div className="flex items-center justify-between">
                <span>Draft entries excluded</span>
                <Badge variant="secondary">{draftCount}</Badge>
              </div>

              {communityUpdates.length > 0 && (
                <div className="border-t border-border pt-2.5 space-y-1.5">
                  <p className="font-semibold text-foreground flex items-center gap-1.5">
                    <Megaphone className="h-3.5 w-3.5 text-teal" />
                    Live Published Updates:
                  </p>
                  <ul className="space-y-1 list-disc pl-4">
                    {communityUpdates.map((u) => (
                      <li key={u.id} className="text-foreground/85">
                        {u.title}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {publishedEntries.length > 0 && (
                <div className="border-t border-border pt-2.5 space-y-1.5">
                  <p className="font-semibold text-foreground flex items-center gap-1.5">
                    <BookOpen className="h-3.5 w-3.5 text-primary" />
                    Permanent Knowledge:
                  </p>
                  <ul className="space-y-1 list-disc pl-4">
                    {publishedEntries.map((entry) => (
                      <li key={entry.id} className="text-foreground/85">
                        {entry.title}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="flex flex-col gap-2 pt-1">
                <Button
                  variant="outline"
                  size="sm"
                  className="w-full"
                  onClick={onGoToUpdates}
                >
                  <Megaphone className="h-3.5 w-3.5" />
                  Manage Community Updates
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="w-full"
                  onClick={onGoToKnowledgeBase}
                >
                  <BookOpen className="h-3.5 w-3.5" />
                  Manage Knowledge Base
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm flex items-center gap-2">
                <MessageCircle className="h-4 w-4 text-whatsapp" />
                Future Channel: WhatsApp Bot
              </CardTitle>
            </CardHeader>
            <CardContent className="text-xs text-muted-foreground leading-relaxed space-y-2">
              <p>
                This website chat runs on the shared <code>POST /api/chat</code>{' '}
                endpoint.
              </p>
              <p>
                Automated WhatsApp Business Platform connection is planned for a
                future release and is not active in this MVP.
              </p>
            </CardContent>
          </Card>
        </aside>
      </div>
    </div>
  )
}
