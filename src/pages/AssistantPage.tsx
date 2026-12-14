import { useState } from 'react'
import type { AssistantConfig, KnowledgeEntry } from '@shared/assistantTypes'
import type { LanguageCode } from '@shared/types'
import {
  BookOpen,
  Bot,
  Check,
  ExternalLink,
  Globe,
  Info,
  MessageCircle,
  MessageSquareText,
  Power,
  ShieldCheck,
} from 'lucide-react'
import {
  DemoControlBanner,
  type DemoLoadMode,
} from '@/components/DemoControlBanner'
import { Alert } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { LANGUAGE_MAP, SUPPORTED_LANGUAGES } from '@/lib/constants'
import { cn } from '@/lib/utils'

interface AssistantPageProps {
  config: AssistantConfig
  entries: KnowledgeEntry[]
  onSaveConfig: (next: AssistantConfig) => void
  onLoadHopeDemo: (mode: DemoLoadMode) => void
  onGoToKnowledgeBase: () => void
  onGoToPreview: () => void
  onOpenPublicView: () => void
}

export function AssistantPage({
  config,
  entries,
  onSaveConfig,
  onLoadHopeDemo,
  onGoToKnowledgeBase,
  onGoToPreview,
  onOpenPublicView,
}: AssistantPageProps) {
  const [name, setName] = useState(config.name)
  const [organisationName, setOrganisationName] = useState(
    config.organisationName,
  )
  const [welcomeMessage, setWelcomeMessage] = useState(config.welcomeMessage)
  const [supportedLanguages, setSupportedLanguages] = useState<LanguageCode[]>(
    config.supportedLanguages,
  )
  const [communicationInstructions, setCommunicationInstructions] = useState(
    config.communicationInstructions,
  )
  const [enabled, setEnabled] = useState(config.enabled)
  const [savedNotice, setSavedNotice] = useState<string | null>(null)
  const [validationError, setValidationError] = useState<string | null>(null)

  const publishedCount = entries.filter((e) => e.status === 'published').length
  const draftCount = entries.filter((e) => e.status === 'draft').length

  const handleToggleLanguage = (code: LanguageCode) => {
    setSupportedLanguages((prev) => {
      if (prev.includes(code)) {
        if (prev.length === 1) return prev
        return prev.filter((item) => item !== code)
      }
      return [...prev, code]
    })
  }

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault()
    const cleanName = name.trim()
    const cleanWelcome = welcomeMessage.trim()
    if (cleanName.length < 2) {
      setValidationError(
        'Please enter an assistant name (at least 2 characters).',
      )
      return
    }
    if (cleanWelcome.length < 10) {
      setValidationError(
        'Please write a welcoming greeting message (at least 10 characters).',
      )
      return
    }
    setValidationError(null)
    onSaveConfig({
      name: cleanName,
      organisationName: organisationName.trim(),
      welcomeMessage: cleanWelcome,
      supportedLanguages:
        supportedLanguages.length > 0 ? supportedLanguages : ['en'],
      communicationInstructions: communicationInstructions.trim(),
      enabled,
      updatedAt: new Date().toISOString(),
    })
    setSavedNotice('Assistant configuration saved on this browser.')
    window.setTimeout(() => setSavedNotice(null), 3200)
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-1.5">
            <Badge variant={config.enabled ? 'success' : 'secondary'}>
              {config.enabled ? 'Assistant Active' : 'Assistant Paused'}
            </Badge>
            <Badge variant="outline">
              {publishedCount} Published · {draftCount} Draft
            </Badge>
          </div>
          <h1 className="text-2xl font-bold tracking-[-0.02em] text-foreground">
            Assistant Setup &amp; Channels
          </h1>
          <p className="mt-1 text-[15px] text-muted-foreground max-w-2xl">
            Configure your organisation&rsquo;s multilingual community assistant
            without any AI training or technical setup.
          </p>
        </div>

        <div className="flex flex-wrap gap-2 shrink-0">
          <Button variant="outline" size="sm" onClick={onOpenPublicView}>
            <ExternalLink className="h-4 w-4" />
            Public /chat
          </Button>
          <Button size="sm" onClick={onGoToPreview}>
            <MessageSquareText className="h-4 w-4" />
            Preview Chatbot
          </Button>
        </div>
      </div>

      {/* Safe Demo Banner */}
      <DemoControlBanner entries={entries} onLoadDemo={onLoadHopeDemo} compact />

      {/* Channel Status Summary */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="font-medium">
              Approved Knowledge
            </CardDescription>
            <div className="text-2xl font-bold text-foreground">
              {publishedCount}{' '}
              <span className="text-sm font-normal text-muted-foreground">
                published {publishedCount === 1 ? 'entry' : 'entries'}
              </span>
            </div>
          </CardHeader>
          <CardContent className="pt-0 space-y-2.5">
            <p className="text-xs text-muted-foreground">
              {draftCount > 0
                ? `${draftCount} draft ${draftCount === 1 ? 'entry stays' : 'entries stay'} hidden until published.`
                : 'Only published entries are used to answer community questions.'}
            </p>
            <Button
              variant="outline"
              size="sm"
              onClick={onGoToKnowledgeBase}
              className="w-full"
            >
              <BookOpen className="h-4 w-4" />
              Manage Knowledge Base
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between gap-2">
              <CardDescription className="font-medium">
                Channel 1 · Active
              </CardDescription>
              <Badge variant="success" className="text-[11px]">
                Live MVP
              </Badge>
            </div>
            <CardTitle className="text-base flex items-center gap-2">
              <Globe className="h-4 w-4 text-primary" />
              Website Chatbot
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0 space-y-2.5">
            <p className="text-xs text-muted-foreground">
              Mobile-first multilingual chat available in Preview and standalone{' '}
              <code>/chat</code>.
            </p>
            <Button
              variant="outline"
              size="sm"
              onClick={onOpenPublicView}
              className="w-full"
            >
              <ExternalLink className="h-4 w-4" />
              Open Public Chat View
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between gap-2">
              <CardDescription className="font-medium">
                Channel 2 · Roadmap
              </CardDescription>
              <Badge variant="secondary" className="text-[11px]">
                Planned
              </Badge>
            </div>
            <CardTitle className="text-base flex items-center gap-2">
              <MessageCircle className="h-4 w-4 text-whatsapp" />
              WhatsApp Business Bot
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <p className="text-xs text-muted-foreground leading-relaxed">
              Future release: connect an NGO WhatsApp Business number to reuse
              this exact configuration and <code>/api/chat</code> engine. Not
              active in this MVP.
            </p>
          </CardContent>
        </Card>
      </div>

      {savedNotice && (
        <Alert variant="success">
          <Check className="h-4 w-4 shrink-0 mt-0.5" />
          <p className="font-medium">{savedNotice}</p>
        </Alert>
      )}

      {validationError && (
        <Alert variant="destructive" role="alert">
          <p className="font-medium">{validationError}</p>
        </Alert>
      )}

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_330px] lg:items-start">
        {/* Configuration Form */}
        <form onSubmit={handleSubmit} className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Bot className="h-5 w-5 text-primary" />
                Assistant Configuration
              </CardTitle>
              <CardDescription>
                Changes update the live welcome preview on the right. Save to
                apply across Preview and Public <code>/chat</code>.
              </CardDescription>
            </CardHeader>

            <CardContent className="space-y-5">
              {/* Active / Paused Switch */}
              <div className="flex flex-col gap-3 rounded-md border border-border bg-surface-subtle p-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm font-semibold text-foreground">
                    Assistant Status
                  </p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {enabled
                      ? 'Active — community members can ask questions in English, Hindi, or Bengali.'
                      : 'Paused — the public chatbot shows a polite offline notice.'}
                  </p>
                </div>
                <Button
                  type="button"
                  variant={enabled ? 'default' : 'outline'}
                  size="sm"
                  aria-pressed={enabled}
                  onClick={() => setEnabled((prev) => !prev)}
                  className="shrink-0"
                >
                  <Power className="h-4 w-4" />
                  {enabled ? 'Active' : 'Paused'}
                </Button>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="assistant-name">
                    Assistant Name <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="assistant-name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g., Hope Sahayak"
                    maxLength={80}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="assistant-org">Organisation Identity</Label>
                  <Input
                    id="assistant-org"
                    value={organisationName}
                    onChange={(e) => setOrganisationName(e.target.value)}
                    placeholder="e.g., Hope Foundation (Kolkata)"
                    maxLength={120}
                  />
                </div>
              </div>

              {/* Supported Languages */}
              <fieldset className="space-y-2.5">
                <legend className="text-sm font-semibold text-foreground">
                  Supported Languages <span className="text-destructive">*</span>
                </legend>
                <div className="grid gap-2.5 sm:grid-cols-3">
                  {SUPPORTED_LANGUAGES.map((lang) => {
                    const checked = supportedLanguages.includes(lang.code)
                    return (
                      <label
                        key={lang.code}
                        className={cn(
                          'flex cursor-pointer items-center gap-3 rounded-md border p-3 transition-colors',
                          checked
                            ? 'border-primary bg-primary-soft'
                            : 'border-input bg-card hover:bg-surface-subtle',
                        )}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => handleToggleLanguage(lang.code)}
                          className="h-4 w-4 rounded border-input accent-primary"
                        />
                        <div>
                          <div className="text-sm font-semibold text-foreground">
                            {lang.name}
                          </div>
                          <div
                            className={cn(
                              'text-xs text-muted-foreground',
                              lang.scriptClass,
                            )}
                          >
                            {lang.nativeName}
                          </div>
                        </div>
                      </label>
                    )
                  })}
                </div>
              </fieldset>

              {/* Welcome Message */}
              <div className="space-y-2">
                <Label htmlFor="assistant-welcome">
                  Welcome Message <span className="text-destructive">*</span>
                </Label>
                <Textarea
                  id="assistant-welcome"
                  rows={3}
                  value={welcomeMessage}
                  onChange={(e) => setWelcomeMessage(e.target.value)}
                  placeholder="Write a warm greeting explaining what community members can ask..."
                  maxLength={500}
                />
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>Shown at the start of every beneficiary conversation.</span>
                  <span className="tabular-nums">
                    {welcomeMessage.length}/500
                  </span>
                </div>
              </div>

              {/* Communication Instructions */}
              <div className="space-y-2">
                <Label htmlFor="assistant-instructions">
                  Tone &amp; Communication Instructions
                </Label>
                <Textarea
                  id="assistant-instructions"
                  rows={3}
                  value={communicationInstructions}
                  onChange={(e) => setCommunicationInstructions(e.target.value)}
                  placeholder="e.g., Speak warmly and simply using everyday words..."
                  maxLength={800}
                />
                <p className="text-xs text-muted-foreground">
                  Guides tone only. Grounding safety rules (answering strictly
                  from published knowledge and never inventing fees or details)
                  are always enforced on the server.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-border">
                <Button type="submit" size="lg">
                  Save Assistant Configuration
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={onGoToKnowledgeBase}
                >
                  Edit Knowledge Base
                </Button>
              </div>
            </CardContent>
          </Card>
        </form>

        {/* Right Column: Live Welcome Preview + Guardrails */}
        <aside className="space-y-4">
          {/* Live Welcome Message Preview */}
          <Card className="overflow-hidden">
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between gap-2">
                <CardTitle className="text-sm">Live Welcome Preview</CardTitle>
                <Badge
                  variant={enabled ? 'success' : 'secondary'}
                  className="text-[10.5px]"
                >
                  {enabled ? 'Active' : 'Paused'}
                </Badge>
              </div>
              <CardDescription className="text-xs">
                How community members will see your assistant header and
                greeting.
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-1">
              <div className="overflow-hidden rounded-md border border-border bg-chat-canvas">
                <div className="bg-primary px-3.5 py-2.5 text-primary-foreground">
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-white/15">
                      <Bot className="h-4 w-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="truncate text-xs font-bold">
                        {name.trim() || 'Assistant Name'}
                      </div>
                      <div className="truncate text-[11px] text-primary-foreground/80">
                        {organisationName.trim() || 'Your Organisation'}
                      </div>
                    </div>
                  </div>
                  <div className="mt-2 flex flex-wrap gap-1">
                    {supportedLanguages.map((code) => (
                      <span
                        key={code}
                        className={cn(
                          'rounded-xs bg-white/15 px-1.5 py-0.5 text-[10px] font-medium',
                          LANGUAGE_MAP[code].scriptClass,
                        )}
                      >
                        {LANGUAGE_MAP[code].nativeName}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="p-3">
                  {enabled ? (
                    <div className="rounded-lg border border-border bg-card p-3 text-xs text-foreground shadow-[0_1px_2px_rgba(28,36,32,0.06)] leading-relaxed whitespace-pre-wrap">
                      {welcomeMessage.trim() || 'Your welcome message will appear here...'}
                    </div>
                  ) : (
                    <div className="rounded-lg border border-border bg-card p-3 text-xs text-muted-foreground text-center shadow-[0_1px_2px_rgba(28,36,32,0.06)]">
                      Assistant is paused. Visitors will see a polite offline
                      notice.
                    </div>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-primary" />
                Grounded Safety Guardrails
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-1.5 text-xs text-muted-foreground leading-relaxed">
              <ul className="list-disc pl-4 space-y-1.5">
                <li>
                  Uses <strong>published entries only</strong> — drafts are
                  filtered on both client and server.
                </li>
                <li>Never invents fees, dates, eligibility, or contacts.</li>
                <li>Cites matching programme entries automatically.</li>
              </ul>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm flex items-center gap-2">
                <Info className="h-4 w-4 text-teal" />
                Local Prototype Storage
              </CardTitle>
            </CardHeader>
            <CardContent className="text-xs text-muted-foreground leading-relaxed">
              Assistant settings and knowledge entries are stored locally in
              this browser (<code>localStorage</code>) and are not yet synced
              across multiple devices or organisations.
            </CardContent>
          </Card>
        </aside>
      </div>
    </div>
  )
}
