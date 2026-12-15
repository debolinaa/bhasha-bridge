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
  ArrowRight,
  BookOpen,
  Bot,
  Calendar,
  Info,
  Megaphone,
  RotateCcw,
  Send,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react'
import { BhashaMascot } from '@/components/BhashaMascot'
import { LivingDoodleLayer } from '@/components/LivingDoodleLayer'
import { Alert } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { ChatApiError, sendAssistantChatMessage } from '@/lib/api'
import { buildFollowUpSuggestions } from '@/lib/chatSuggestions'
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
      placeholder: 'अपना प्रश्न यहाँ लिखें...',
      send: 'भेजें',
      thinking: 'स्वीकृत जानकारी और घोषणाएँ जाँची जा रही हैं...',
      officialAnnouncement: 'आधिकारिक घोषणा',
      publishedBy: 'प्रकाशित द्वारा',
      latestBadge: 'नवीनतम',
      askAbout: 'इसके बारे में पूछें',
      askPromptPrefix: 'कृपया इस घोषणा के बारे में बताएं:',
      suggestedHeading: 'बातचीत शुरू करने के लिए प्रश्न चुनें',
      followUpHeading: 'आप यह भी पूछ सकते हैं',
      safeTestLabel: 'सुरक्षा जाँच (अनुपलब्ध जानकारी)',
      reset: 'साफ़ करें',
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
      placeholder: 'আপনার প্রশ্ন এখানে লিখুন...',
      send: 'পাঠান',
      thinking: 'অনুমোদিত তথ্য ও ঘোষণা যাচাই করা হচ্ছে...',
      officialAnnouncement: 'অফিশিয়াল ঘোষণা',
      publishedBy: 'প্রকাশক',
      latestBadge: 'সর্বশেষ',
      askAbout: 'এটি সম্পর্কে জিজ্ঞাসা করুন',
      askPromptPrefix: 'অনুগ্রহ করে এই ঘোষণাটি সম্পর্কে জানান:',
      suggestedHeading: 'কথোপকথন শুরু করতে একটি প্রশ্ন বেছে নিন',
      followUpHeading: 'আপনি আরও জিজ্ঞাসা করতে পারেন',
      safeTestLabel: 'নিরাপত্তা যাচাই (অজানা তথ্য)',
      reset: 'মুছুন',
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
    thinking: 'Checking approved knowledge and announcements...',
    officialAnnouncement: 'Official Announcement',
    publishedBy: 'Published by',
    latestBadge: 'Latest',
    askAbout: 'Ask about this',
    askPromptPrefix: 'Tell me more about this announcement:',
    suggestedHeading: 'Suggested questions',
    followUpHeading: 'Continue the conversation',
    safeTestLabel: 'Test safe boundary (unspecified detail)',
    reset: 'Clear',
    sourceLabel: 'Source',
    announcementLabel: 'Announcement',
    aiAssistantTag: 'AI Assistant',
    youLabel: 'You',
    unansweredNote: 'Not in approved records',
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

function formatMessageTime(iso: string): string {
  try {
    return new Intl.DateTimeFormat('en-IN', {
      hour: 'numeric',
      minute: '2-digit',
    }).format(new Date(iso))
  } catch {
    return ''
  }
}

function renderFormattedMessage(content: string) {
  const blocks = content
    .trim()
    .split(/\n{2,}/)
    .map((block) => block.trim())
    .filter(Boolean)

  if (blocks.length === 0) return null

  return (
    <div className="space-y-2">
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
              className="list-disc pl-4 space-y-1 leading-relaxed"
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
              className="list-decimal pl-4 space-y-1 leading-relaxed"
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
    return Array.from(new Set([base[0], ...scenarioPrompts])).slice(0, 4)
  }, [
    hasHopeDemo,
    activeScenario,
    activeLanguage,
    publishedEntries,
    communityUpdates,
  ])

  useEffect(() => {
    saveSessionMessages(messages)
  }, [messages])

  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    bottomRef.current?.scrollIntoView({
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
      block: 'nearest',
    })
  }, [messages, isSending, communityUpdates.length])

  const handleSend = async (
    overrideText?: string,
    overrideLanguage?: LanguageCode,
  ) => {
    const question = (overrideText ?? inputText).trim()
    if (!question || isSending || !config.enabled) return

    const requestLanguage: LanguageCode =
      overrideLanguage && availableLanguages.includes(overrideLanguage)
        ? overrideLanguage
        : activeLanguage

    if (overrideLanguage && availableLanguages.includes(overrideLanguage)) {
      setSelectedLanguage(overrideLanguage)
    }

    setErrorMessage(null)
    setLastFailedQuestion(null)

    const userMsg: ChatUiMessage = {
      id: `user-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      role: 'user',
      content: question,
      language: requestLanguage,
      createdAt: new Date().toISOString(),
    }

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
        language: requestLanguage,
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

      if (
        availableLanguages.includes(response.language) &&
        response.language !== requestLanguage
      ) {
        setSelectedLanguage(response.language)
      }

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
  const assistantTurnCount = messages.reduce(
    (count, msg) => count + (msg.role === 'assistant' ? 1 : 0),
    0,
  )
  const activeContextualFollowUps =
    !isSending && lastMessage?.role === 'assistant'
      ? buildFollowUpSuggestions(
          lastMessage.suggestedFollowUps ?? [],
          activeLanguage,
          [...availableLanguages],
          assistantTurnCount,
        )
      : []

  return (
    <div
      className={cn(
        'flex flex-col overflow-hidden rounded-[14px] border border-border bg-card shadow-[0_1px_4px_rgba(20,30,24,0.06)]',
        standalone ? 'min-h-[calc(100vh-5.5rem)]' : 'min-h-[640px]',
      )}
    >
      {/* Clean Messenger Header */}
      <div className="border-b border-border bg-card px-4 py-3 sm:px-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-sage-border bg-primary-soft shadow-[0_1px_2px_rgba(20,83,60,0.12)]">
              <BhashaMascot
                character="bhasha"
                mood={isSending ? 'thinking' : 'idle'}
                size={36}
              />
              <span
                className={cn(
                  'absolute right-0 bottom-0 h-2.5 w-2.5 rounded-full ring-2 ring-card',
                  config.enabled ? 'bg-success' : 'bg-subtle-foreground',
                )}
              />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h2 className="text-[14.5px] font-semibold tracking-[-0.015em] text-foreground truncate">
                  {config.name}
                </h2>
                {hasHopeDemo && (
                  <span className="rounded-full bg-primary-soft px-2 py-0.5 text-[10.5px] font-medium text-primary">
                    Demo
                  </span>
                )}
              </div>
              <p className="text-[12px] text-muted-foreground truncate">
                {config.organisationName.trim() ||
                  'Verified Community Information'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Refined Segmented Language Control */}
            <div
              className="inline-flex rounded-full border border-border bg-surface-subtle p-0.5"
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
                      'rounded-full px-2.5 py-1 text-[12px] font-medium transition-colors duration-150',
                      meta.scriptClass,
                      active
                        ? 'bg-card text-primary shadow-[0_1px_2px_rgba(20,30,24,0.08)]'
                        : 'text-muted-foreground hover:text-foreground',
                    )}
                  >
                    {meta.nativeName}
                  </button>
                )
              })}
            </div>

            {messages.length > 0 && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={handleReset}
                aria-label={uiCopy.reset}
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">{uiCopy.reset}</span>
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Paused State */}
      {!config.enabled ? (
        <div className="flex flex-1 flex-col items-center justify-center p-6 sm:p-8 chat-wallpaper">
          <div className="w-full max-w-sm rounded-[14px] border border-border bg-card p-6 text-center shadow-[0_1px_3px_rgba(20,30,24,0.07)] space-y-2.5">
            <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-surface-subtle border border-border text-muted-foreground">
              <Info className="h-5 w-5" />
            </div>
            <h3 className="text-[15px] font-semibold text-foreground">
              {uiCopy.pausedTitle}
            </h3>
            <p className="text-[13px] text-muted-foreground leading-relaxed">
              {uiCopy.pausedBody}
            </p>
          </div>
        </div>
      ) : (
        <>
          {/* Unified Conversation Feed with Subtle Living Community Doodle Wallpaper */}
          <div className="relative flex-1 overflow-hidden chat-wallpaper flex flex-col">
            <LivingDoodleLayer variant="chat" />
            <div className="relative z-10 flex-1 overflow-y-auto px-4 py-5 sm:px-6 space-y-4">
            {/* 1. AI Assistant Welcome Bubble */}
            <div className="flex flex-col items-start gap-1 bb-chat-in">
              <div className="flex items-center gap-1.5 px-1 text-[11.5px] font-medium text-muted-foreground">
                <Bot className="h-3.5 w-3.5 text-primary" />
                <span>
                  {config.name} · {uiCopy.aiAssistantTag}
                </span>
              </div>
              <div className="max-w-[94%] sm:max-w-[82%] rounded-[16px] rounded-tl-[4px] border border-border/85 bg-card px-4 py-3.5 shadow-[0_1px_2px_rgba(20,30,24,0.06)] space-y-3">
                <div className="text-[13.5px] text-foreground">
                  {renderFormattedMessage(config.welcomeMessage)}
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-2.5 text-[11.5px] text-muted-foreground">
                  <span className="inline-flex items-center gap-1.5 font-medium text-primary">
                    <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
                    Approved organisation knowledge
                  </span>
                  <span className="tabular-nums text-subtle-foreground">
                    {publishedEntries.length}{' '}
                    {publishedEntries.length === 1 ? 'programme' : 'programmes'}{' '}
                    · {communityUpdates.length}{' '}
                    {communityUpdates.length === 1 ? 'update' : 'updates'}
                  </span>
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
                      className="max-w-[96%] sm:max-w-[86%] bb-chat-in"
                    >
                      <div className="overflow-hidden rounded-[14px] border border-chat-broadcast-border bg-chat-broadcast shadow-[0_1px_3px_rgba(20,30,24,0.07)]">
                        {/* Authoritative Organisation Header Strip */}
                        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-sage-border/75 bg-primary-soft px-4 py-2">
                          <div className="flex items-center gap-1.5 text-[11.5px] font-semibold text-primary">
                            <Megaphone className="h-3.5 w-3.5 shrink-0" />
                            <span>
                              {orgDisplayName} · {uiCopy.officialAnnouncement}
                            </span>
                          </div>
                          <div className="flex items-center gap-2 text-[11px]">
                            {isLatest && (
                              <span className="rounded-full bg-primary px-2 py-0.5 text-[10px] font-medium text-primary-foreground">
                                {uiCopy.latestBadge}
                              </span>
                            )}
                            {update.publishedAt && (
                              <span className="text-muted-foreground tabular-nums">
                                {formatShortDate(update.publishedAt)}
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Broadcast Content */}
                        <div className="p-4 space-y-2.5">
                          <div className="flex flex-wrap items-center gap-2 text-[11.5px] text-muted-foreground">
                            <span className="font-medium text-foreground">
                              {update.category}
                            </span>
                            {update.effectiveDate && (
                              <>
                                <span className="text-subtle-foreground">·</span>
                                <span className="inline-flex items-center gap-1">
                                  <Calendar className="h-3 w-3 text-sage" />
                                  {update.effectiveDate}
                                </span>
                              </>
                            )}
                          </div>

                          <h3
                            lang={localized.matchedLanguage}
                            className="type-display text-[17px] sm:text-[18px] text-foreground break-words [overflow-wrap:anywhere]"
                          >
                            {localized.title}
                          </h3>

                          <div
                            lang={localized.matchedLanguage}
                            className={cn(
                              'text-[13.5px] text-foreground/90',
                              locMeta.scriptClass,
                            )}
                          >
                            {renderFormattedMessage(localized.body)}
                          </div>

                          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-2.5">
                            <span className="text-[11.5px] text-subtle-foreground">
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
                                'inline-flex items-center gap-1 text-[12px] font-medium text-primary hover:underline disabled:opacity-50',
                                activeMeta.scriptClass,
                              )}
                            >
                              <span>{uiCopy.askAbout}</span>
                              <ArrowRight className="h-3 w-3 shrink-0" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </article>
                  )
                })}
              </div>
            )}

            {/* 3. Conversation Starter Prompts (before first user turn) */}
            {messages.length === 0 && (
              <div className="space-y-2.5 pt-0.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p
                    className={cn(
                      'text-[11.5px] font-medium text-muted-foreground',
                      activeMeta.scriptClass,
                    )}
                  >
                    {uiCopy.suggestedHeading}
                  </p>

                  {hasHopeDemo && (
                    <div
                      className="flex flex-wrap gap-1"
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
                              'rounded-full px-2.5 py-0.5 text-[11.5px] font-medium transition-colors',
                              active
                                ? 'bg-primary text-primary-foreground'
                                : 'text-muted-foreground hover:bg-card hover:text-foreground',
                            )}
                          >
                            {scenario.title}
                          </button>
                        )
                      })}
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap gap-2">
                  {starterPrompts.map((question, idx) => (
                    <button
                      key={`${activeLanguage}-${activeScenario.id}-${question}`}
                      type="button"
                      disabled={isSending}
                      onClick={() => void handleSend(question)}
                      style={{
                        animationDelay: `${Math.min(idx, 4) * 30}ms`,
                      }}
                      className={cn(
                        'bb-chip-enter max-w-full rounded-full border border-border bg-card px-3.5 py-1.5 text-left text-[12.5px] font-medium text-foreground shadow-[0_1px_2px_rgba(20,30,24,0.05)] whitespace-normal leading-snug transition-colors duration-150 hover:border-primary/45 hover:bg-primary-soft disabled:opacity-50',
                        activeMeta.scriptClass,
                      )}
                    >
                      {question}
                    </button>
                  ))}

                  {hasHopeDemo && (
                    <button
                      key={`${activeLanguage}-${activeScenario.id}-safe`}
                      type="button"
                      disabled={isSending}
                      onClick={() =>
                        void handleSend(
                          activeScenario.safeBoundaryPrompt[activeLanguage],
                        )
                      }
                      style={{ animationDelay: '120ms' }}
                      className={cn(
                        'bb-chip-enter inline-flex max-w-full items-center gap-1.5 rounded-full border border-warning-border bg-warning-bg px-3.5 py-1.5 text-left text-[12.5px] font-medium text-warning-text shadow-[0_1px_2px_rgba(20,30,24,0.04)] whitespace-normal leading-snug transition-colors hover:bg-[#f9edd4] disabled:opacity-50',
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
                  data-testid={
                    isUser ? 'chat-message-user' : 'chat-message-assistant'
                  }
                  className={cn(
                    'flex flex-col gap-1',
                    isUser ? 'items-end bb-chat-out' : 'items-start bb-chat-in',
                  )}
                >
                  <div className="flex items-center gap-1.5 px-0.5 text-[11px] font-medium text-muted-foreground">
                    {!isUser && <Bot className="h-3 w-3 text-primary" />}
                    <span>
                      {isUser
                        ? uiCopy.youLabel
                        : `${config.name} · ${uiCopy.aiAssistantTag}`}
                    </span>
                  </div>

                  <div
                    lang={msg.language}
                    className={cn(
                      'max-w-[90%] sm:max-w-[80%] rounded-[16px] px-4 py-3 text-[13.5px] break-words [overflow-wrap:anywhere]',
                      msgMeta.scriptClass,
                      isUser
                        ? 'bg-chat-user border border-chat-user-border text-chat-user-foreground rounded-tr-[4px] shadow-[0_1px_1px_rgba(20,30,24,0.06)]'
                        : 'bg-card border border-border/85 text-foreground rounded-tl-[4px] shadow-[0_1px_2px_rgba(20,30,24,0.06)]',
                    )}
                  >
                    {renderFormattedMessage(msg.content)}

                    {msg.createdAt && (
                      <div
                        className={cn(
                          'mt-1.5 flex justify-end text-[10.5px] tabular-nums',
                          isUser
                            ? 'text-primary/70'
                            : 'text-subtle-foreground',
                        )}
                      >
                        {formatMessageTime(msg.createdAt)}
                      </div>
                    )}

                    {!isUser &&
                      (msg.sources?.length ||
                        msg.answeredFromKnowledge === false) && (
                        <div className="mt-2.5 flex flex-wrap items-center gap-1.5 border-t border-border pt-2.5">
                          {msg.sources &&
                            msg.sources.map((src) => (
                              <span
                                key={src.id}
                                className={cn(
                                  'inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-medium',
                                  src.sourceType === 'announcement'
                                    ? 'border-sage-border bg-primary-soft text-primary'
                                    : 'border-border bg-surface-subtle text-muted-foreground',
                                )}
                              >
                                {src.sourceType === 'announcement' ? (
                                  <Megaphone className="h-3 w-3 shrink-0" />
                                ) : (
                                  <BookOpen className="h-3 w-3 shrink-0 text-primary" />
                                )}
                                {src.sourceType === 'announcement'
                                  ? uiCopy.announcementLabel
                                  : uiCopy.sourceLabel}
                                : {src.title}
                              </span>
                            ))}
                          {msg.answeredFromKnowledge === false && (
                            <span className="inline-flex items-center rounded-full border border-warning-border bg-warning-bg px-2.5 py-0.5 text-[11px] font-medium text-warning-text">
                              {uiCopy.unansweredNote}
                            </span>
                          )}
                        </div>
                      )}
                  </div>
                </div>
              )
            })}

            {/* 5. Contextual Follow-Up Chips */}
            {activeContextualFollowUps.length > 0 && (
              <div
                className="space-y-1.5 pt-0.5"
                aria-label="Contextual follow-up suggestions"
              >
                <p
                  className={cn(
                    'text-[11.5px] font-medium text-muted-foreground px-0.5',
                    activeMeta.scriptClass,
                  )}
                >
                  {uiCopy.followUpHeading}
                </p>
                <div className="flex flex-wrap gap-2">
                  {activeContextualFollowUps.map((chip, idx) => (
                    <button
                      key={`${chip.language}-${chip.text}`}
                      type="button"
                      lang={chip.language}
                      onClick={() =>
                        void handleSend(
                          chip.text,
                          chip.isLanguageSwitch ? chip.language : undefined,
                        )
                      }
                      style={{
                        animationDelay: `${Math.min(idx, 3) * 35}ms`,
                      }}
                      className={cn(
                        'bb-chip-enter max-w-full rounded-full border border-border bg-card px-3.5 py-1.5 text-left text-[12.5px] font-medium text-foreground shadow-[0_1px_2px_rgba(20,30,24,0.05)] whitespace-normal leading-snug transition-colors duration-150 hover:border-primary/45 hover:bg-primary-soft',
                        LANGUAGE_MAP[chip.language].scriptClass,
                      )}
                    >
                      {chip.text}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Subtle Three-Dot Typing & Processing Indicator with Bhasha Thinking */}
            {isSending && (
              <div className="flex flex-col items-start gap-1" role="status" aria-live="polite">
                <div className="flex items-center gap-1.5 px-0.5 text-[11px] font-medium text-muted-foreground">
                  <Bot className="h-3 w-3 text-primary" />
                  <span>
                    {config.name} · {uiCopy.aiAssistantTag}
                  </span>
                </div>
                <div className="flex items-end gap-2">
                  <BhashaMascot character="bhasha" mood="thinking" size={40} />
                  <div className="bb-thinking-bubble inline-flex items-center gap-2.5 rounded-[16px] rounded-tl-[4px] border border-border/85 bg-card px-4 py-2.5 text-[12.5px] text-muted-foreground shadow-[0_1px_2px_rgba(20,30,24,0.06)]">
                    <span
                      className="inline-flex items-center gap-1 shrink-0"
                      aria-hidden="true"
                    >
                      <span className="bb-typing-dot" />
                      <span className="bb-typing-dot" />
                      <span className="bb-typing-dot" />
                    </span>
                    <span className={activeMeta.scriptClass}>
                      {uiCopy.thinking}
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* Error Alert */}
            {errorMessage && (
              <Alert variant="destructive" role="alert">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <div className="flex-1 space-y-2">
                  <p className="text-[12.5px] font-medium">{errorMessage}</p>
                  {lastFailedQuestion && (
                    <Button
                      type="button"
                      variant="destructiveOutline"
                      size="sm"
                      className="h-7 text-[12px]"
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
          </div>

          {/* Friendly WhatsApp/Google Pill Composer Dock */}
          <form
            onSubmit={handleFormSubmit}
            className="border-t border-border bg-surface-subtle/80 p-3 sm:px-4 sm:py-3"
          >
            <div className="flex items-center gap-2 rounded-full border border-input bg-card pl-4 pr-1.5 py-1.5 shadow-[0_1px_2px_rgba(20,30,24,0.05)] transition-all focus-within:border-primary focus-within:ring-[3px] focus-within:ring-primary/14">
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
                  'h-8 flex-1 bg-transparent text-[13.5px] text-foreground placeholder:text-subtle-foreground focus:outline-none disabled:opacity-60',
                  activeMeta.scriptClass,
                )}
              />
              <button
                type="submit"
                disabled={!inputText.trim() || isSending}
                aria-label={uiCopy.send}
                className="inline-flex h-8 w-8 sm:w-auto sm:px-3.5 items-center justify-center gap-1.5 rounded-full bg-primary text-[12.5px] font-medium text-primary-foreground shadow-[0_1px_2px_rgba(20,83,60,0.22)] transition-all hover:bg-primary-hover disabled:pointer-events-none disabled:opacity-40 shrink-0"
              >
                <span className="hidden sm:inline">{uiCopy.send}</span>
                <Send className="h-3.5 w-3.5" />
              </button>
            </div>
          </form>
        </>
      )}
    </div>
  )
}
