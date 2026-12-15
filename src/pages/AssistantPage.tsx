import { useState } from 'react'
import type { AssistantConfig, KnowledgeEntry } from '@shared/assistantTypes'
import type { LanguageCode } from '@shared/types'
import {
  Bot,
  Check,
  ExternalLink,
  Globe,
  MessageCircle,
  MessageSquareText,
  Power,
  Send,
  ShieldCheck,
} from 'lucide-react'
import { BhashaMascot } from '@/components/BhashaMascot'
import { type DemoLoadMode } from '@/components/DemoControlBanner'
import { Alert } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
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
      setValidationError('Enter an assistant name (at least 2 characters).')
      return
    }
    if (cleanWelcome.length < 10) {
      setValidationError('Write a greeting message (at least 10 characters).')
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
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1.5">
          <h1 className="type-page-title text-[28px] sm:text-[32px] text-foreground">
            WhatsApp Chatbot Setup &amp; Channels
          </h1>
          <p className="text-[13.5px] text-muted-foreground max-w-2xl">
            Configure your organisation&rsquo;s multilingual WhatsApp Chatbot
            Assistant and manage connected communication channels.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <Button variant="outline" size="sm" onClick={onOpenPublicView}>
            Public /chat
            <ExternalLink className="h-3.5 w-3.5" />
          </Button>
          <Button size="sm" onClick={onGoToPreview}>
            <MessageSquareText className="h-3.5 w-3.5" />
            Preview WhatsApp Chatbot
          </Button>
        </div>
      </div>

      {/* Unified 2-Column Channel Architecture Bar */}
      <section aria-labelledby="channels-heading" className="space-y-2">
        <div className="flex items-center justify-between px-0.5">
          <h2
            id="channels-heading"
            className="text-[11.5px] font-semibold uppercase tracking-[0.06em] text-sage"
          >
            Connected Channels
          </h2>
          <span className="text-[11.5px] text-muted-foreground tabular-nums">
            {publishedCount} published {publishedCount === 1 ? 'entry' : 'entries'}
            {draftCount > 0 ? ` · ${draftCount} draft hidden` : ''}
          </span>
        </div>

        <div className="grid sm:grid-cols-2 rounded-[14px] border border-chat-broadcast-border/80 bg-card divide-y sm:divide-y-0 sm:divide-x divide-border shadow-[0_1px_4px_rgba(20,30,24,0.06)] overflow-hidden">
          <div className="p-4 sm:px-5 flex items-start justify-between gap-3">
            <div className="flex items-start gap-3 min-w-0">
              <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary-soft text-primary">
                <Globe className="h-4 w-4" />
              </div>
              <div className="space-y-1 min-w-0">
                <p className="text-[13.5px] font-semibold text-foreground leading-snug">
                  WhatsApp Chatbot Preview
                </p>
                <p className="text-[12.5px] text-muted-foreground leading-relaxed">
                  Active on <code>/chat</code> and Studio Preview using approved
                  programme records and published broadcasts.
                </p>
              </div>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-success-border bg-success-bg px-2.5 py-0.5 text-[11px] font-medium text-success shrink-0">
              <span className="h-1.5 w-1.5 rounded-full bg-success" />
              Live
            </span>
          </div>

          <div className="p-4 sm:px-5 flex items-start justify-between gap-3 bg-surface-subtle/40">
            <div className="flex items-start gap-3 min-w-0">
              <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-whatsapp-soft text-whatsapp">
                <MessageCircle className="h-4 w-4" />
              </div>
              <div className="space-y-1 min-w-0">
                <p className="text-[13.5px] font-semibold text-foreground leading-snug">
                  WhatsApp Business Platform
                </p>
                <p className="text-[12.5px] text-muted-foreground leading-relaxed">
                  Planned future channel reusing this exact assistant
                  configuration and <code>POST /api/chat</code> endpoint. Not
                  active in this MVP.
                </p>
              </div>
            </div>
            <span className="rounded-full border border-border bg-card px-2.5 py-0.5 text-[11px] font-medium text-muted-foreground shrink-0">
              Planned
            </span>
          </div>
        </div>
      </section>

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

      {/* Main 2-Column Setup + Sticky Miniature Chatbot Preview */}
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_328px] items-start">
        <form
          onSubmit={handleSubmit}
          className="rounded-[14px] border border-chat-broadcast-border/90 bg-card shadow-[0_2px_6px_rgba(20,30,24,0.07)] divide-y divide-border overflow-hidden"
        >
          {/* Primary Section Header Strip (consistent with Chatbot Preview cards) */}
          <div className="flex items-center justify-between gap-3 border-b border-sage-border/75 bg-primary-soft px-5 py-3">
            <div className="flex items-center gap-2 text-[13px] font-semibold text-primary">
              <Bot className="h-4 w-4 shrink-0" />
              <span>Assistant Configuration</span>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-sage-border bg-card px-2.5 py-0.5 text-[11px] font-medium text-foreground">
              <span
                className={cn(
                  'h-1.5 w-1.5 rounded-full',
                  enabled ? 'bg-success' : 'bg-subtle-foreground',
                )}
              />
              {enabled ? 'Active' : 'Paused'}
            </span>
          </div>

          {/* Availability Toggle */}
          <div className="px-5 py-4 sm:px-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between bg-surface-subtle/50">
            <div className="space-y-0.5">
              <p className="text-[13.5px] font-semibold text-foreground">
                Assistant Availability
              </p>
              <p className="text-[12.5px] text-muted-foreground">
                {enabled
                  ? 'Active — visitors can ask questions in supported languages.'
                  : 'Paused — visitors see a polite offline message.'}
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
              <Power className="h-3.5 w-3.5" />
              {enabled ? 'Active' : 'Paused'}
            </Button>
          </div>

          {/* Identity, Languages, Welcome & Tone Fields */}
          <div className="p-5 sm:p-6 space-y-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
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

              <div className="space-y-1.5">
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
            <fieldset className="space-y-2">
              <legend className="text-[12.5px] font-medium text-foreground">
                Supported Languages <span className="text-destructive">*</span>
              </legend>
              <div className="grid gap-2.5 sm:grid-cols-3">
                {SUPPORTED_LANGUAGES.map((lang) => {
                  const checked = supportedLanguages.includes(lang.code)
                  return (
                    <label
                      key={lang.code}
                      className={cn(
                        'flex cursor-pointer items-center gap-2.5 rounded-[10px] border px-3 py-2.5 transition-colors',
                        checked
                          ? 'border-sage-border bg-primary-soft/75'
                          : 'border-input bg-card hover:bg-surface-subtle',
                      )}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => handleToggleLanguage(lang.code)}
                        className="sr-only"
                      />
                      <span
                        className={cn(
                          'flex h-4 w-4 shrink-0 items-center justify-center rounded-[4px] border transition-colors',
                          checked
                            ? 'border-primary bg-primary text-primary-foreground'
                            : 'border-input bg-card',
                        )}
                      >
                        {checked && <Check className="h-3 w-3" />}
                      </span>
                      <div className="min-w-0">
                        <div className="text-[13px] font-medium text-foreground leading-tight">
                          {lang.name}
                        </div>
                        <div
                          className={cn(
                            'text-[11.5px] text-muted-foreground',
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
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <Label htmlFor="assistant-welcome">
                  Welcome Message <span className="text-destructive">*</span>
                </Label>
                <span className="text-[11.5px] text-subtle-foreground tabular-nums">
                  {welcomeMessage.length}/500
                </span>
              </div>
              <Textarea
                id="assistant-welcome"
                rows={3}
                value={welcomeMessage}
                onChange={(e) => setWelcomeMessage(e.target.value)}
                placeholder="Write a clear greeting explaining what community members can ask..."
                maxLength={500}
              />
            </div>

            {/* Tone Instructions */}
            <div className="space-y-1.5">
              <Label htmlFor="assistant-instructions">
                Tone &amp; Communication Guidelines
              </Label>
              <Textarea
                id="assistant-instructions"
                rows={3}
                value={communicationInstructions}
                onChange={(e) => setCommunicationInstructions(e.target.value)}
                placeholder="e.g., Speak warmly and simply using everyday words..."
                maxLength={800}
              />
              <p className="text-[12px] text-muted-foreground">
                Guides tone only. Strict grounding rules (answering only from
                approved records) are enforced on the server.
              </p>
            </div>
          </div>

          {/* Save Footer */}
          <div className="bg-surface-subtle px-5 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onGoToKnowledgeBase}
            >
              Manage Knowledge Base
            </Button>
            <Button type="submit" size="default">
              Save Configuration
            </Button>
          </div>
        </form>

        {/* Right: Sticky Miniature Chatbot Preview + Quiet Guardrails */}
        <aside className="space-y-4 lg:sticky lg:top-[72px]">
          <div className="space-y-2">
            <div className="flex items-center justify-between px-0.5">
              <span className="text-[11.5px] font-semibold uppercase tracking-[0.06em] text-sage">
                Live Widget Preview
              </span>
              <button
                type="button"
                onClick={onGoToPreview}
                className="text-[11.5px] font-medium text-primary hover:underline"
              >
                Full preview
              </button>
            </div>

            {/* Authentic Miniature Mirror of AssistantChat */}
            <div className="rounded-[14px] border border-chat-broadcast-border/80 bg-card shadow-[0_1px_4px_rgba(20,30,24,0.06)] overflow-hidden">
              {/* Mini Messenger Header */}
              <div className="border-b border-border bg-card px-3.5 py-2.5 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-sage-border bg-primary-soft shadow-[0_1px_2px_rgba(20,83,60,0.12)]">
                    <BhashaMascot
                      character="bhasha"
                      mood={enabled ? 'idle' : 'thinking'}
                      size={32}
                    />
                    <span
                      className={cn(
                        'absolute right-0 bottom-0 h-2 w-2 rounded-full ring-2 ring-card',
                        enabled ? 'bg-success' : 'bg-subtle-foreground',
                      )}
                    />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-[13px] font-semibold tracking-[-0.01em] text-foreground leading-tight">
                      {name.trim() || 'Assistant Name'}
                    </p>
                    <p className="truncate text-[11px] text-muted-foreground">
                      {organisationName.trim() || 'Your Organisation'}
                    </p>
                  </div>
                </div>

                {/* Mini Pill Language Switcher */}
                <div className="inline-flex rounded-full border border-border bg-surface-subtle p-0.5 shrink-0">
                  {supportedLanguages.map((code, idx) => (
                    <span
                      key={code}
                      className={cn(
                        'rounded-full px-1.5 py-0.5 text-[10px] font-medium',
                        LANGUAGE_MAP[code].scriptClass,
                        idx === 0
                          ? 'bg-card text-primary shadow-[0_1px_1px_rgba(20,30,24,0.08)]'
                          : 'text-muted-foreground',
                      )}
                    >
                      {LANGUAGE_MAP[code].nativeName}
                    </span>
                  ))}
                </div>
              </div>

              {/* Mini Wallpaper Conversation Body */}
              <div className="chat-wallpaper p-3.5 space-y-2.5">
                {enabled ? (
                  <div className="space-y-1">
                    <div className="flex items-center gap-1 px-0.5 text-[10.5px] font-medium text-muted-foreground">
                      <Bot className="h-3 w-3 text-primary" />
                      <span className="truncate">
                        {name.trim() || 'Assistant'} · AI Assistant
                      </span>
                    </div>
                    <div className="rounded-[14px] rounded-tl-[4px] border border-border/85 bg-card px-3.5 py-3 shadow-[0_1px_2px_rgba(20,30,24,0.06)] space-y-2.5">
                      <p className="text-[12.5px] text-foreground leading-relaxed whitespace-pre-wrap">
                        {welcomeMessage.trim() ||
                          'Your welcome message will appear here...'}
                      </p>
                      <div className="flex items-center justify-between gap-2 border-t border-border pt-2 text-[10.5px] text-muted-foreground">
                        <span className="inline-flex items-center gap-1 font-medium text-primary">
                          <ShieldCheck className="h-3 w-3 shrink-0" />
                          Approved knowledge
                        </span>
                        <span className="tabular-nums text-subtle-foreground">
                          {publishedCount}{' '}
                          {publishedCount === 1 ? 'programme' : 'programmes'}
                        </span>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="rounded-[12px] border border-border bg-card p-3.5 text-[12px] text-muted-foreground text-center shadow-[0_1px_2px_rgba(20,30,24,0.05)]">
                    Assistant is paused. Visitors will see a polite offline
                    notice.
                  </div>
                )}
              </div>

              {/* Mini Non-Interactive Composer Dock */}
              <div
                aria-hidden="true"
                className="border-t border-border bg-surface-subtle/80 px-3 py-2"
              >
                <div className="flex items-center justify-between gap-2 rounded-full border border-input bg-card pl-3 pr-1 py-1">
                  <span className="text-[11.5px] text-subtle-foreground truncate">
                    Ask a question...
                  </span>
                  <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-primary/85 text-primary-foreground shrink-0">
                    <Send className="h-3 w-3" />
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Quieter Secondary Guardrails Card */}
          <div className="rounded-[14px] border border-border/90 bg-card/90 p-4 space-y-2 shadow-[0_1px_2px_rgba(28,36,30,0.04)]">
            <div className="flex items-center gap-1.5 text-[12px] font-semibold text-foreground">
              <ShieldCheck className="h-3.5 w-3.5 text-primary" />
              Server Grounding Guardrails
            </div>
            <ul className="space-y-1 text-[11.5px] text-muted-foreground leading-relaxed">
              <li>• Draft entries are never sent to the model.</li>
              <li>• Unspecified fees, dates, or rules are never invented.</li>
              <li>• Stored locally in browser <code>localStorage</code>.</li>
            </ul>
          </div>
        </aside>
      </div>
    </div>
  )
}
