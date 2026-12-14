import { useEffect, useMemo, useRef, useState } from 'react'
import type {
  AssistantConfig,
  ChatUiMessage,
  KnowledgeEntry,
  PublishedCommunityUpdate,
} from '@shared/assistantTypes'
import type { LanguageCode } from '@shared/types'
import {
  AlertCircle,
  BookOpen,
  Bot,
  Calendar,
  Info,
  Loader2,
  Megaphone,
  MessageSquareReply,
  RotateCcw,
  Send,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react'
import { Alert } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { ChatApiError, sendAssistantChatMessage } from '@/lib/api'
import { LANGUAGE_MAP } from '@/lib/constants'
import {
  DEMO_CONVERSATION_SCENARIOS,
  isDemoEntryId,
  type DemoConversationScenario,
} from '@/lib/demo/hopeFoundation'
import { formatShortDate } from '@/lib/share'
import { getLocalizedUpdateContent } from '@/lib/updates'
import { cn } from '@/lib/utils'

interface AssistantChatProps {
  config: AssistantConfig
  publishedEntries: KnowledgeEntry[]
  communityUpdates: PublishedCommunityUpdate[]
  standalone?: boolean
}

const CHAT_SESSION_STORAGE_KEY = 'bhashabridge.chat.session.v1'

function loadSessionMessages(): ChatUiMessage[] {
  if (typeof window === 'undefined') return []
  try {
    const raw = window.sessionStorage.getItem(CHAT_SESSION_STORAGE_KEY)
    if (!raw) return []
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed.filter(
      (m): m is ChatUiMessage =>
        Boolean(m && typeof m === 'object') &&
        typeof (m as Partial<ChatUiMessage>).id === 'string' &&
        ((m as Partial<ChatUiMessage>).role === 'user' ||
          (m as Partial<ChatUiMessage>).role === 'assistant') &&
        typeof (m as Partial<ChatUiMessage>).content === 'string',
    )
  } catch {
    return []
  }
}

function saveSessionMessages(messages: ChatUiMessage[]): void {
  if (typeof window === 'undefined') return
  try {
    window.sessionStorage.setItem(
      CHAT_SESSION_STORAGE_KEY,
      JSON.stringify(messages.slice(-30)),
    )
  } catch {
    // Ignore sessionStorage restrictions
  }
}

function getUiCopy(lang: LanguageCode) {
  if (lang === 'hi') {
    return {
      placeholder: 'अपना प्रश्न यहाँ लिखें (हिन्दी, বাংলা या English में)...',
      send: 'भेजें',
      thinking: 'स्वीकृत जानकारी और घोषणाएँ जाँची जा रही हैं...',
      officialAnnouncement: 'आधिकारिक घोषणा',
      publishedBy: 'प्रकाशित द्वारा',
      latestBadge: 'नवीनतम',
      askAbout: 'इस घोषणा के बारे में पूछें',
      askPromptPrefix: 'कृपया इस घोषणा के बारे में बताएं:',
      suggestedHeading: 'बातचीत शुरू करने के लिए प्रश्न चुनें',
      followUpHeading: 'आप यह भी पूछ सकते हैं',
      safeTestLabel: 'सुरक्षा जाँच (अनुपलब्ध जानकारी)',
      reset: 'चैट साफ़ करें',
      sourceLabel: 'स्रोत',
      announcementLabel: 'घोषणा',
      aiAssistantTag: 'एआई सहायक',
      youLabel: 'आप',
      unansweredNote: 'स्वीकृत रिकॉर्ड में उपलब्ध नहीं',
      pausedTitle: 'यह सहायक अभी अस्थायी रूप से बंद है',
      pausedBody: 'कृपया जानकारी के लिए सीधे संस्था से संपर्क करें।',
    }
  }
  if (lang === 'bn') {
    return {
      placeholder: 'আপনার প্রশ্ন এখানে লিখুন (বাংলা, हिन्दी বা English-এ)...',
      send: 'পাঠান',
      thinking: 'অনুমোদিত তথ্য ও ঘোষণা যাচাই করা হচ্ছে...',
      officialAnnouncement: 'অফিশিয়াল ঘোষণা',
      publishedBy: 'প্রকাশক',
      latestBadge: 'সর্বশেষ',
      askAbout: 'এই ঘোষণা সম্পর্কে জিজ্ঞাসা করুন',
      askPromptPrefix: 'অনুগ্রহ করে এই ঘোষণাটি সম্পর্কে জানান:',
      suggestedHeading: 'কথোপকথন শুরু করতে একটি প্রশ্ন বেছে নিন',
      followUpHeading: 'আপনি আরও জিজ্ঞাসা করতে পারেন',
      safeTestLabel: 'নিরাপত্তা যাচাই (অজানা তথ্য)',
      reset: 'চ্যাট মুছুন',
      sourceLabel: 'উৎস',
      announcementLabel: 'ঘোষণা',
      aiAssistantTag: 'এআই সহায়ক',
      youLabel: 'আপনি',
      unansweredNote: 'অনুমোদিত রেকর্ডে উল্লেখ নেই',
      pausedTitle: 'এই সহায়কটি বর্তমানে সাময়িকভাবে বন্ধ আছে',
      pausedBody: 'অনুগ্রহ করে সরাসরি সংস্থার সাথে যোগাযোগ করুন।',
    }
  }
  return {
    placeholder: 'Ask a question or reply to an announcement...',
    send: 'Send',
    thinking: 'Checking approved information and announcements...',
    officialAnnouncement: 'Official Announcement',
    publishedBy: 'Published by',
    latestBadge: 'Latest',
    askAbout: 'Ask about this announcement',
    askPromptPrefix: 'Tell me more about this announcement:',
    suggestedHeading: 'Start a conversation',
    followUpHeading: 'Suggested follow-up questions',
    safeTestLabel: 'Test safe boundary (unspecified detail)',
    reset: 'Clear chat',
    sourceLabel: 'Source',
    announcementLabel: 'Announcement',
    aiAssistantTag: 'AI Assistant',
    youLabel: 'You',
    unansweredNote: 'Not specified in approved records',
    pausedTitle: 'This assistant is currently paused',
    pausedBody:
      'Please contact the organisation directly for programme information.',
  }
}

function buildStarterQuestions(
  publishedEntries: KnowledgeEntry[],
  communityUpdates: PublishedCommunityUpdate[],
  language: LanguageCode,
): string[] {
  const questions: string[] = []
  questions.push(
    language === 'hi'
      ? 'वर्तमान में कौन-कौन से कार्यक्रम उपलब्ध हैं?'
      : language === 'bn'
        ? 'বর্তমানে কী কী কর্মসূচি উপলব্ধ আছে?'
        : 'What programmes are currently available?',
  )
  if (communityUpdates.length > 0) {
    questions.push(
      language === 'hi'
        ? 'क्या कोई आगामी कार्यक्रम या नई घोषणा है?'
        : language === 'bn'
          ? 'কোনো আসন্ন অনুষ্ঠান বা নতুন ঘোষণা আছে কি?'
          : 'Are there any upcoming events or recent announcements?',
    )
  }
  if (publishedEntries.length > 0) {
    const first = publishedEntries[0]
    questions.push(
      language === 'hi'
        ? `${first.title} के बारे में बताएं।`
        : language === 'bn'
          ? `${first.title} সম্পর্কে জানান।`
          : `Tell me about the ${first.title}.`,
    )
  }
  return questions
}

function renderFormattedMessage(content: string) {
  const blocks = content
    .trim()
    .split(/\n{2,}/)
    .map((block) => block.trim())
    .filter(Boolean)

  if (blocks.length === 0) return null

  return (
    <div className="space-y-2.5">
      {blocks.map((block, blockIdx) => {
        const lines = block
          .split('\n')
          .map((line) => line.trim())
          .filter(Boolean)

        const isBulletList =
          lines.length > 0 && lines.every((l) => /^[-*•]\s+/.test(l))
        const isNumberedList =
          lines.length > 0 && lines.every((l) => /^\d+[.)]\s+/.test(l))

        if (isBulletList) {
          return (
            <ul
              key={blockIdx}
              className="list-disc pl-5 space-y-1.5 leading-relaxed"
            >
              {lines.map((line, lineIdx) => (
                <li key={lineIdx}>{line.replace(/^[-*•]\s+/, '')}</li>
              ))}
            </ul>
          )
        }

        if (isNumberedList) {
          return (
            <ol
              key={blockIdx}
              className="list-decimal pl-5 space-y-1.5 leading-relaxed"
            >
              {lines.map((line, lineIdx) => (
                <li key={lineIdx}>{line.replace(/^\d+[.)]\s+/, '')}</li>
              ))}
            </ol>
          )
        }

        return (
          <p
            key={blockIdx}
            className="whitespace-pre-wrap leading-relaxed break-words [overflow-wrap:anywhere]"
          >
            {block}
          </p>
        )
      })}
    </div>
  )
}

export function AssistantChat({
  config,
  publishedEntries,
  communityUpdates,
  standalone = false,
}: AssistantChatProps) {
  const availableLanguages: LanguageCode[] =
    config.supportedLanguages.length > 0
      ? config.supportedLanguages
      : ['en', 'hi', 'bn']

  const [selectedLanguage, setSelectedLanguage] = useState<LanguageCode>(
    availableLanguages[0],
  )
  const [selectedScenarioId, setSelectedScenarioId] =
    useState<DemoConversationScenario['id']>('education')
  const [messages, setMessages] = useState<ChatUiMessage[]>(() =>
    loadSessionMessages(),
  )
  const [inputText, setInputText] = useState('')
  const [isSending, setIsSending] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [lastFailedQuestion, setLastFailedQuestion] = useState<string | null>(
    null,
  )

  const bottomRef = useRef<HTMLDivElement | null>(null)

  const activeLanguage: LanguageCode = availableLanguages.includes(
    selectedLanguage,
  )
    ? selectedLanguage
    : availableLanguages[0]

  const orgDisplayName =
    config.organisationName.replace(/\s*\(.*Demo\)\s*/i, '').trim() ||
    config.organisationName.trim() ||
    'Organisation'

  const hasHopeDemo = useMemo(
    () => publishedEntries.some((entry) => isDemoEntryId(entry.id)),
    [publishedEntries],
  )

  const activeScenario =
    DEMO_CONVERSATION_SCENARIOS.find((s) => s.id === selectedScenarioId) ??
    DEMO_CONVERSATION_SCENARIOS[0]

  const uiCopy = getUiCopy(activeLanguage)
  const activeMeta = LANGUAGE_MAP[activeLanguage]

  const starterPrompts = useMemo(() => {
    const base = buildStarterQuestions(
      publishedEntries,
      communityUpdates,
      activeLanguage,
    )
    if (!hasHopeDemo) return base
    const scenarioPrompts = activeScenario.prompts[activeLanguage]
    return Array.from(new Set([base[0], ...scenarioPrompts])).slice(0, 5)
  }, [
    hasHopeDemo,
    activeScenario,
    activeLanguage,
    publishedEntries,
    communityUpdates,
  ])

  // Persist visitor/AI conversation in sessionStorage across view refreshes
  useEffect(() => {
    saveSessionMessages(messages)
  }, [messages])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
  }, [messages, isSending, communityUpdates.length])

  const handleSend = async (overrideText?: string) => {
    const question = (overrideText ?? inputText).trim()
    if (!question || isSending || !config.enabled) return

    setErrorMessage(null)
    setLastFailedQuestion(null)

    const userMsg: ChatUiMessage = {
      id: `user-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      role: 'user',
      content: question,
      language: activeLanguage,
      createdAt: new Date().toISOString(),
    }

    // Send up to 16 recent turns in exact sequence for continuous multi-turn context
    const historyPayload = messages.slice(-16).map((m) => ({
      role: m.role,
      content: m.content,
    }))

    setMessages((prev) => [...prev, userMsg])
    if (!overrideText) setInputText('')
    setIsSending(true)

    try {
      const approvedEntries = publishedEntries.filter(
        (entry) => entry.status === 'published',
      )
      const approvedUpdates = communityUpdates.filter(
        (u) => u.status === 'published',
      )

      const response = await sendAssistantChatMessage({
        message: question,
        language: activeLanguage,
        history: historyPayload,
        assistant: {
          name: config.name,
          organisationName: config.organisationName,
          communicationInstructions: config.communicationInstructions,
          supportedLanguages: availableLanguages,
        },
        knowledgeEntries: approvedEntries,
        communityUpdates: approvedUpdates,
      })

      const assistantMsg: ChatUiMessage = {
        id: `asst-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        role: 'assistant',
        content: response.reply,
        language: response.language,
        sources: response.sources,
        suggestedFollowUps: response.suggestedFollowUps,
        answeredFromKnowledge: response.answeredFromKnowledge,
        createdAt: new Date().toISOString(),
      }

      setMessages((prev) => [...prev, assistantMsg])
    } catch (err) {
      setLastFailedQuestion(question)
      if (err instanceof ChatApiError) {
        setErrorMessage(err.message)
      } else {
        setErrorMessage(
          'Something went wrong while contacting the assistant. Please try again.',
        )
      }
    } finally {
      setIsSending(false)
    }
  }

  /**
   * Clears ONLY the visitor/AI conversation history.
   * Official organisation announcements remain intact in the broadcast feed.
   */
  const handleReset = () => {
    setMessages([])
    if (typeof window !== 'undefined') {
      try {
        window.sessionStorage.removeItem(CHAT_SESSION_STORAGE_KEY)
      } catch {
        // Ignore
      }
    }
    setErrorMessage(null)
    setLastFailedQuestion(null)
    setInputText('')
  }

  const handleFormSubmit = (event: React.FormEvent) => {
    event.preventDefault()
    void handleSend()
  }

  const lastMessage = messages[messages.length - 1]
  const activeContextualFollowUps =
    !isSending &&
    lastMessage?.role === 'assistant' &&
    lastMessage.suggestedFollowUps &&
    lastMessage.suggestedFollowUps.length > 0
      ? lastMessage.suggestedFollowUps
      : []

  return (
    <div
      className={cn(
        'flex flex-col overflow-hidden rounded-lg border border-border bg-card shadow-[0_1px_3px_rgba(28,36,32,0.06)]',
        standalone ? 'min-h-[calc(100vh-5.5rem)]' : 'min-h-[640px]',
      )}
    >
      {/* Chat Header */}
      <div className="border-b border-border bg-primary px-4 py-3.5 text-primary-foreground sm:px-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white/15">
              <Bot className="h-5 w-5 text-white" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-base font-bold leading-tight truncate">
                  {config.name}
                </h2>
                {hasHopeDemo && (
                  <span className="rounded-xs bg-white/15 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-primary-foreground/95">
                    Demo
                  </span>
                )}
              </div>
              <p className="text-xs text-primary-foreground/85 truncate mt-0.5">
                {config.organisationName.trim() ||
                  'Verified Community Information'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div
              className="inline-flex rounded-md bg-black/20 p-0.5"
              role="group"
              aria-label="Chat language"
            >
              {availableLanguages.map((code) => {
                const meta = LANGUAGE_MAP[code]
                const active = activeLanguage === code
                return (
                  <button
                    key={code}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setSelectedLanguage(code)}
                    className={cn(
                      'rounded-sm px-2.5 py-1 text-xs font-semibold transition-colors',
                      meta.scriptClass,
                      active
                        ? 'bg-white text-primary shadow-2xs'
                        : 'text-primary-foreground/85 hover:text-white',
                    )}
                  >
                    {meta.nativeName}
                  </button>
                )
              })}
            </div>

            {messages.length > 0 && (
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1.5 rounded-md bg-white/15 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-white/25 transition-colors"
                aria-label={uiCopy.reset}
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">{uiCopy.reset}</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Paused State */}
      {!config.enabled ? (
        <div className="flex flex-1 flex-col items-center justify-center p-6 sm:p-8 bg-chat-canvas">
          <div className="w-full max-w-sm rounded-lg border border-border bg-card p-6 text-center shadow-[0_1px_3px_rgba(28,36,32,0.08)] space-y-3">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-lg bg-surface-subtle border border-border text-muted-foreground">
              <Info className="h-6 w-6" />
            </div>
            <h3 className="text-base font-semibold text-foreground">
              {uiCopy.pausedTitle}
            </h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              {uiCopy.pausedBody}
            </p>
          </div>
        </div>
      ) : (
        <>
          {/* Unified Conversation Feed */}
          <div className="flex-1 overflow-y-auto bg-chat-canvas px-3.5 py-5 sm:px-5 space-y-4">
            {/* 1. AI Assistant Welcome Message */}
            <div className="flex flex-col items-start gap-1.5">
              <div className="flex items-center gap-1.5 px-1 text-[11px] font-semibold text-muted-foreground">
                <Bot className="h-3.5 w-3.5 text-primary" />
                <span>
                  {config.name} · {uiCopy.aiAssistantTag}
                </span>
              </div>
              <div className="max-w-[94%] sm:max-w-[84%] rounded-xl rounded-bl-xs border border-border bg-card px-4 py-3.5 shadow-[0_1px_3px_rgba(28,36,32,0.08)] space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary">
                    <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
                    Approved organisation knowledge &amp; announcements
                  </span>
                  <span className="text-[11px] font-medium text-muted-foreground tabular-nums">
                    {publishedEntries.length}{' '}
                    {publishedEntries.length === 1 ? 'programme' : 'programmes'}{' '}
                    · {communityUpdates.length}{' '}
                    {communityUpdates.length === 1 ? 'update' : 'updates'}
                  </span>
                </div>
                <div className="text-[14.5px] text-foreground">
                  {renderFormattedMessage(config.welcomeMessage)}
                </div>
              </div>
            </div>

            {/* 2. Human-Authored Official Organisation Broadcasts (Chronological) */}
            {communityUpdates.length > 0 && (
              <div
                aria-label="Official organisation announcements"
                className="space-y-3.5"
              >
                {communityUpdates.map((update, idx) => {
                  const isLatest = idx === communityUpdates.length - 1
                  const localized = getLocalizedUpdateContent(
                    update,
                    activeLanguage,
                  )
                  const locMeta = LANGUAGE_MAP[localized.matchedLanguage]

                  return (
                    <article
                      key={update.id}
                      data-testid="organisation-broadcast-message"
                      className="flex flex-col items-start gap-1.5"
                    >
                      <div className="flex flex-wrap items-center gap-1.5 px-1 text-[11px] font-bold text-primary">
                        <Megaphone className="h-3.5 w-3.5 shrink-0" />
                        <span>
                          {orgDisplayName} — {uiCopy.officialAnnouncement}
                        </span>
                        {isLatest && (
                          <Badge
                            variant="success"
                            className="text-[10px] py-0 px-1.5"
                          >
                            {uiCopy.latestBadge}
                          </Badge>
                        )}
                      </div>

                      <div className="w-full max-w-[96%] sm:max-w-[88%] rounded-xl border border-chat-broadcast-border border-l-4 border-l-primary bg-chat-broadcast px-4 py-4 shadow-[0_1px_3px_rgba(28,36,32,0.08)] space-y-2.5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <Badge variant="default" className="text-[11px]">
                              {update.category}
                            </Badge>
                            {update.effectiveDate && (
                              <span className="inline-flex items-center gap-1 text-[11px] font-medium text-muted-foreground">
                                <Calendar className="h-3 w-3 text-primary" />
                                {update.effectiveDate}
                              </span>
                            )}
                          </div>
                          {update.publishedAt && (
                            <span className="text-[11px] text-muted-foreground">
                              {formatShortDate(update.publishedAt)}
                            </span>
                          )}
                        </div>

                        <h3
                          lang={localized.matchedLanguage}
                          className={cn(
                            'text-[15.5px] font-bold tracking-[-0.01em] text-foreground break-words [overflow-wrap:anywhere]',
                            locMeta.scriptClass,
                          )}
                        >
                          {localized.title}
                        </h3>

                        <div
                          lang={localized.matchedLanguage}
                          className={cn(
                            'text-[14.5px] text-foreground',
                            locMeta.scriptClass,
                          )}
                        >
                          {renderFormattedMessage(localized.body)}
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-chat-broadcast-border pt-2.5">
                          <span className="text-[11.5px] font-medium text-muted-foreground">
                            {uiCopy.publishedBy} {orgDisplayName}
                          </span>
                          <button
                            type="button"
                            disabled={isSending}
                            onClick={() =>
                              void handleSend(
                                `${uiCopy.askPromptPrefix} "${localized.title}"`,
                              )
                            }
                            className={cn(
                              'inline-flex items-center gap-1.5 rounded-md border border-chat-broadcast-border bg-card px-2.5 py-1.5 text-xs font-semibold text-primary shadow-[0_1px_1px_rgba(28,36,32,0.05)] hover:border-primary hover:bg-primary-soft transition-colors disabled:opacity-50',
                              activeMeta.scriptClass,
                            )}
                          >
                            <MessageSquareReply className="h-3.5 w-3.5 shrink-0" />
                            <span>{uiCopy.askAbout}</span>
                          </button>
                        </div>
                      </div>
                    </article>
                  )
                })}
              </div>
            )}

            {/* 3. Conversation Starter Prompts (before first user turn) */}
            {messages.length === 0 && (
              <div className="space-y-2.5 pt-1">
                <p
                  className={cn(
                    'text-xs font-semibold text-foreground/80 px-0.5',
                    activeMeta.scriptClass,
                  )}
                >
                  {uiCopy.suggestedHeading}
                </p>

                {hasHopeDemo && (
                  <div
                    className="flex flex-wrap gap-1.5"
                    role="tablist"
                    aria-label="Conversation topics"
                  >
                    {DEMO_CONVERSATION_SCENARIOS.map((scenario) => {
                      const active = scenario.id === activeScenario.id
                      return (
                        <button
                          key={scenario.id}
                          type="button"
                          role="tab"
                          aria-selected={active}
                          onClick={() => setSelectedScenarioId(scenario.id)}
                          className={cn(
                            'rounded-md border px-2.5 py-1 text-xs font-semibold transition-colors shadow-[0_1px_1px_rgba(28,36,32,0.04)]',
                            active
                              ? 'border-primary bg-primary text-primary-foreground'
                              : 'border-border bg-card text-foreground hover:border-primary/50 hover:bg-primary-soft',
                          )}
                        >
                          {scenario.title}
                        </button>
                      )
                    })}
                  </div>
                )}

                <div className="flex flex-wrap gap-2">
                  {starterPrompts.map((question) => (
                    <button
                      key={question}
                      type="button"
                      disabled={isSending}
                      onClick={() => void handleSend(question)}
                      className={cn(
                        'max-w-full rounded-lg border border-border bg-card px-3.5 py-2 text-left text-xs font-medium text-foreground shadow-[0_1px_2px_rgba(28,36,32,0.06)] whitespace-normal leading-snug hover:border-primary hover:bg-primary-soft transition-colors disabled:opacity-50',
                        activeMeta.scriptClass,
                      )}
                    >
                      {question}
                    </button>
                  ))}

                  {hasHopeDemo && (
                    <button
                      type="button"
                      disabled={isSending}
                      onClick={() =>
                        void handleSend(
                          activeScenario.safeBoundaryPrompt[activeLanguage],
                        )
                      }
                      className={cn(
                        'inline-flex max-w-full items-center gap-1.5 rounded-lg border border-warning-border bg-warning-bg px-3.5 py-2 text-left text-xs font-medium text-warning-text shadow-[0_1px_2px_rgba(28,36,32,0.05)] whitespace-normal leading-snug hover:bg-[#f6ead0] transition-colors disabled:opacity-50',
                        activeMeta.scriptClass,
                      )}
                      title={uiCopy.safeTestLabel}
                    >
                      <ShieldAlert className="h-3.5 w-3.5 shrink-0" />
                      <span>
                        {activeScenario.safeBoundaryPrompt[activeLanguage]}
                      </span>
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* 4. Multi-Turn User & AI Message Thread */}
            {messages.map((msg) => {
              const msgMeta = LANGUAGE_MAP[msg.language] ?? activeMeta
              const isUser = msg.role === 'user'

              return (
                <div
                  key={msg.id}
                  data-testid={isUser ? 'chat-message-user' : 'chat-message-assistant'}
                  className={cn(
                    'flex flex-col gap-1.5',
                    isUser ? 'items-end' : 'items-start',
                  )}
                >
                  <div className="flex items-center gap-1.5 px-1 text-[11px] font-semibold text-muted-foreground">
                    {!isUser && <Bot className="h-3.5 w-3.5 text-primary" />}
                    <span>
                      {isUser
                        ? uiCopy.youLabel
                        : `${config.name} · ${uiCopy.aiAssistantTag}`}
                    </span>
                  </div>

                  <div
                    lang={msg.language}
                    className={cn(
                      'max-w-[90%] sm:max-w-[82%] rounded-xl px-4 py-3.5 text-[14.5px] break-words [overflow-wrap:anywhere]',
                      msgMeta.scriptClass,
                      isUser
                        ? 'bg-primary text-primary-foreground rounded-br-xs shadow-[0_1px_2px_rgba(27,77,62,0.22)]'
                        : 'bg-card border border-border text-foreground rounded-bl-xs shadow-[0_1px_3px_rgba(28,36,32,0.08)]',
                    )}
                  >
                    {renderFormattedMessage(msg.content)}

                    {!isUser &&
                      (msg.sources?.length ||
                        msg.answeredFromKnowledge === false) && (
                        <div className="mt-3 flex flex-wrap items-center gap-1.5 border-t border-border pt-2.5">
                          {msg.sources &&
                            msg.sources.map((src) => (
                              <Badge
                                key={src.id}
                                variant={
                                  src.sourceType === 'announcement'
                                    ? 'teal'
                                    : 'secondary'
                                }
                                className="text-[11px] font-medium"
                              >
                                {src.sourceType === 'announcement' ? (
                                  <Megaphone className="h-3 w-3" />
                                ) : (
                                  <BookOpen className="h-3 w-3 text-primary" />
                                )}
                                {src.sourceType === 'announcement'
                                  ? uiCopy.announcementLabel
                                  : uiCopy.sourceLabel}
                                : {src.title}
                              </Badge>
                            ))}
                          {msg.answeredFromKnowledge === false && (
                            <Badge variant="warning" className="text-[11px]">
                              {uiCopy.unansweredNote}
                            </Badge>
                          )}
                        </div>
                      )}
                  </div>
                </div>
              )
            })}

            {/* 5. Dynamic Contextual Follow-Up Suggestions (from Gemini) */}
            {activeContextualFollowUps.length > 0 && (
              <div
                className="pt-1 space-y-2"
                aria-label="Contextual follow-up suggestions"
              >
                <p
                  className={cn(
                    'text-[11.5px] font-semibold text-foreground/80 px-0.5',
                    activeMeta.scriptClass,
                  )}
                >
                  {uiCopy.followUpHeading}:
                </p>
                <div className="flex flex-wrap gap-2">
                  {activeContextualFollowUps.map((followUp) => (
                    <button
                      key={followUp}
                      type="button"
                      onClick={() => void handleSend(followUp)}
                      className={cn(
                        'max-w-full rounded-lg border border-border bg-card px-3.5 py-2 text-left text-xs font-medium text-foreground shadow-[0_1px_2px_rgba(28,36,32,0.06)] whitespace-normal leading-snug hover:border-primary hover:bg-primary-soft transition-colors',
                        activeMeta.scriptClass,
                      )}
                    >
                      {followUp}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Loading Indicator */}
            {isSending && (
              <div
                className="flex items-start"
                role="status"
                aria-live="polite"
              >
                <div className="inline-flex items-center gap-2 rounded-xl border border-border bg-card px-4 py-3 text-xs font-medium text-foreground shadow-[0_1px_3px_rgba(28,36,32,0.08)]">
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-primary" />
                  <span className={activeMeta.scriptClass}>
                    {uiCopy.thinking}
                  </span>
                </div>
              </div>
            )}

            {/* Error Alert */}
            {errorMessage && (
              <Alert variant="destructive" role="alert">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <div className="flex-1 space-y-2">
                  <p className="text-xs font-semibold">{errorMessage}</p>
                  {lastFailedQuestion && (
                    <Button
                      type="button"
                      variant="destructiveOutline"
                      size="sm"
                      className="h-7 text-xs"
                      onClick={() => void handleSend(lastFailedQuestion)}
                    >
                      Retry Question
                    </Button>
                  )}
                </div>
              </Alert>
            )}

            <div ref={bottomRef} />
          </div>

          {/* Composer Footer */}
          <form
            onSubmit={handleFormSubmit}
            className="border-t border-border bg-card p-3 sm:p-4"
          >
            <div className="flex items-center gap-2">
              <input
                type="text"
                lang={activeLanguage}
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder={uiCopy.placeholder}
                aria-label="Type your message to the assistant"
                maxLength={1500}
                disabled={isSending}
                className={cn(
                  'h-11 flex-1 rounded-md border border-input bg-surface-subtle px-3.5 text-[14.5px] text-foreground placeholder:text-muted-foreground/80 focus:border-primary focus:bg-card focus:outline-none focus:ring-2 focus:ring-primary/15 disabled:opacity-60',
                  activeMeta.scriptClass,
                )}
              />
              <Button
                type="submit"
                size="default"
                disabled={!inputText.trim() || isSending}
                className="h-11 px-4 shrink-0"
              >
                <Send className="h-4 w-4" />
                <span className="hidden sm:inline">{uiCopy.send}</span>
              </Button>
            </div>
          </form>
        </>
      )}
    </div>
  )
}
