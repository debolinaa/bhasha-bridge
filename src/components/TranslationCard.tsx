import { useEffect, useMemo, useState } from 'react'
import { runFactualChecks } from '@shared/factualChecks'
import {
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  Megaphone,
  MessageSquareText,
  Pencil,
  RotateCcw,
  Square,
  Volume2,
} from 'lucide-react'
import { ChatbotBroadcastPreview } from '@/components/ChatbotBroadcastPreview'
import { FactualChecksBanner } from '@/components/FactualChecksBanner'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { LANGUAGE_MAP } from '@/lib/constants'
import { copyTextToClipboard } from '@/lib/share'
import { cn } from '@/lib/utils'
import type {
  AnnouncementCategory,
  LanguageCode,
  TranslationItem,
} from '@/types/announcement'

interface TranslationCardProps {
  translation: TranslationItem
  sourceText: string
  sourceLanguage: LanguageCode
  category?: AnnouncementCategory
  effectiveDate?: string
  protectedTerms: string[]
  organisationName?: string
  isSharedToChatbot: boolean
  onShareToChatbot: () => boolean
  onOpenChatbot: () => void
  onChangeText: (language: LanguageCode, nextText: string) => void
  onResetText: (language: LanguageCode) => void
}

export function TranslationCard({
  translation,
  sourceText,
  sourceLanguage,
  category,
  effectiveDate,
  protectedTerms,
  organisationName,
  isSharedToChatbot,
  onShareToChatbot,
  onOpenChatbot,
  onChangeText,
  onResetText,
}: TranslationCardProps) {
  const [copied, setCopied] = useState(false)
  const [copyError, setCopyError] = useState(false)
  const [shareFeedback, setShareFeedback] = useState<
    { type: 'success' | 'error'; message: string } | null
  >(null)
  const [isSpeaking, setIsSpeaking] = useState(false)
  const [viewMode, setViewMode] = useState<'edit' | 'preview'>('edit')

  const meta = LANGUAGE_MAP[translation.language]
  const isSameAsSource = translation.language === sourceLanguage
  const speechSupported =
    typeof window !== 'undefined' && 'speechSynthesis' in window
  const trimmedText = translation.editedText.trim()
  const textareaId = `translation-textarea-${translation.language}`

  const factualSummary = useMemo(
    () =>
      runFactualChecks({
        sourceText,
        translatedText: translation.editedText,
        sourceLanguage,
        targetLanguage: translation.language,
        protectedTerms,
      }),
    [
      sourceText,
      translation.editedText,
      sourceLanguage,
      translation.language,
      protectedTerms,
    ],
  )

  useEffect(() => {
    return () => {
      if (
        isSpeaking &&
        typeof window !== 'undefined' &&
        'speechSynthesis' in window
      ) {
        window.speechSynthesis.cancel()
      }
    }
  }, [isSpeaking])

  const handleCopy = async () => {
    if (!trimmedText) return
    const ok = await copyTextToClipboard(trimmedText)
    if (ok) {
      setCopyError(false)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2400)
    } else {
      setCopyError(true)
    }
  }

  const handleShareClick = () => {
    if (!trimmedText) {
      setShareFeedback({
        type: 'error',
        message: 'Cannot share an empty translation. Add text or reset the draft first.',
      })
      return
    }
    if (isSharedToChatbot) {
      onOpenChatbot()
      return
    }
    const saved = onShareToChatbot()
    if (saved) {
      setShareFeedback({
        type: 'success',
        message:
          'Shared to Chatbot — this announcement is now live as an official organisation broadcast.',
      })
    } else {
      setShareFeedback({
        type: 'error',
        message:
          'Could not save the published announcement to browser storage. Please try again.',
      })
    }
  }

  const handleToggleSpeak = () => {
    if (!speechSupported || !trimmedText) return

    if (isSpeaking) {
      window.speechSynthesis.cancel()
      setIsSpeaking(false)
      return
    }

    try {
      window.speechSynthesis.cancel()
      const utterance = new SpeechSynthesisUtterance(trimmedText)
      utterance.lang = meta.speechLang
      utterance.rate = 0.95
      utterance.onend = () => setIsSpeaking(false)
      utterance.onerror = () => setIsSpeaking(false)
      setIsSpeaking(true)
      window.speechSynthesis.speak(utterance)
    } catch {
      setIsSpeaking(false)
    }
  }

  return (
    <Card className="overflow-hidden">
      <CardHeader className="border-b border-border bg-surface-subtle py-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-base font-bold text-foreground">{meta.name}</h2>
            {meta.nativeName !== meta.name && (
              <span
                className={cn(
                  'text-sm font-semibold text-primary',
                  meta.scriptClass,
                )}
              >
                · {meta.nativeName}
              </span>
            )}
            {isSameAsSource && (
              <Badge variant="teal" className="text-[11px]">
                Simplified version
              </Badge>
            )}
            {translation.isEdited && (
              <Badge variant="warning" className="text-[11px]">
                Edited by you
              </Badge>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {/* Edit / Chatbot Broadcast Preview Switch */}
            <div
              className="inline-flex rounded-md border border-border bg-card p-0.5"
              role="group"
              aria-label={`${meta.name} view mode`}
            >
              <button
                type="button"
                onClick={() => setViewMode('edit')}
                aria-pressed={viewMode === 'edit'}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-sm px-2.5 py-1 text-xs font-semibold transition-colors',
                  viewMode === 'edit'
                    ? 'bg-primary text-primary-foreground'
                    : 'text-muted-foreground hover:text-foreground',
                )}
              >
                <Pencil className="h-3 w-3" />
                Edit
              </button>
              <button
                type="button"
                onClick={() => setViewMode('preview')}
                aria-pressed={viewMode === 'preview'}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-sm px-2.5 py-1 text-xs font-semibold transition-colors',
                  viewMode === 'preview'
                    ? 'bg-primary text-primary-foreground'
                    : 'text-muted-foreground hover:text-foreground',
                )}
              >
                <MessageSquareText className="h-3 w-3" />
                Chatbot Preview
              </button>
            </div>

            {speechSupported && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                disabled={!trimmedText}
                onClick={handleToggleSpeak}
                aria-label={
                  isSpeaking
                    ? `Stop reading ${meta.name} translation aloud`
                    : `Listen to ${meta.name} translation`
                }
                className="h-8 px-2.5 text-xs text-muted-foreground hover:text-foreground"
              >
                {isSpeaking ? (
                  <>
                    <Square className="h-3.5 w-3.5 fill-current text-primary" />
                    Stop
                  </>
                ) : (
                  <>
                    <Volume2 className="h-3.5 w-3.5" />
                    Listen
                  </>
                )}
              </Button>
            )}

            {translation.isEdited && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => onResetText(translation.language)}
                className="h-8 px-2.5 text-xs text-muted-foreground hover:text-foreground"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset draft
              </Button>
            )}
          </div>
        </div>
      </CardHeader>

      <CardContent className="pt-5 space-y-3">
        <FactualChecksBanner summary={factualSummary} />

        {viewMode === 'edit' ? (
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <Label
                htmlFor={textareaId}
                className="text-xs text-muted-foreground font-medium"
              >
                Review or edit this {meta.name} message before sharing to the
                chatbot:
              </Label>
              <span className="text-xs text-muted-foreground tabular-nums">
                {translation.editedText.length} characters
              </span>
            </div>

            <Textarea
              id={textareaId}
              lang={translation.language}
              rows={7}
              value={translation.editedText}
              onChange={(e) => {
                onChangeText(translation.language, e.target.value)
                if (shareFeedback?.type === 'error') setShareFeedback(null)
              }}
              className={cn(
                'min-h-[170px] resize-y text-[15.5px] bg-card',
                meta.scriptClass,
              )}
            />
          </div>
        ) : (
          <ChatbotBroadcastPreview
            text={translation.editedText}
            language={translation.language}
            category={category}
            effectiveDate={effectiveDate}
            organisationName={organisationName}
          />
        )}

        {copyError && (
          <p className="text-xs font-medium text-destructive" role="alert">
            Could not copy automatically. You can select the text above and copy
            it manually.
          </p>
        )}

        {shareFeedback && (
          <div
            role={shareFeedback.type === 'error' ? 'alert' : 'status'}
            className={cn(
              'flex flex-wrap items-center justify-between gap-2 rounded-md border px-3 py-2 text-xs',
              shareFeedback.type === 'success'
                ? 'border-success-border bg-success-bg text-success'
                : 'border-destructive-border bg-destructive-bg text-destructive',
            )}
          >
            <span className="font-medium">{shareFeedback.message}</span>
            {shareFeedback.type === 'success' && (
              <button
                type="button"
                onClick={onOpenChatbot}
                className="inline-flex items-center gap-1 font-semibold underline hover:no-underline"
              >
                Open Public Chatbot
                <ExternalLink className="h-3 w-3" />
              </button>
            )}
          </div>
        )}

        <span className="sr-only" aria-live="polite">
          {copied ? `${meta.name} message copied to clipboard.` : ''}
        </span>
      </CardContent>

      <CardFooter className="flex-col items-stretch gap-3 bg-surface-subtle sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-muted-foreground">
          {isSharedToChatbot
            ? 'Live in the public Community Assistant — edits above sync automatically.'
            : 'Publishes this reviewed announcement into the public Community Assistant feed.'}
        </p>

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center shrink-0">
          <Button
            type="button"
            variant="outline"
            onClick={handleCopy}
            disabled={!trimmedText}
            className={cn(
              'w-full sm:w-auto min-w-[136px]',
              copied &&
                'border-success-border bg-success-bg text-success hover:bg-success-bg',
            )}
          >
            {copied ? (
              <>
                <Check className="h-4 w-4" />
                Copied!
              </>
            ) : (
              <>
                <Copy className="h-4 w-4" />
                Copy Message
              </>
            )}
          </Button>

          {isSharedToChatbot ? (
            <Button
              type="button"
              variant="secondary"
              onClick={onOpenChatbot}
              className="w-full sm:w-auto border-success-border bg-success-bg text-success hover:bg-[#dff0e5]"
            >
              <CheckCircle2 className="h-4 w-4" />
              Shared to Chatbot · View
              <ExternalLink className="h-3.5 w-3.5" />
            </Button>
          ) : (
            <Button
              type="button"
              variant="default"
              disabled={!trimmedText}
              onClick={handleShareClick}
              className="w-full sm:w-auto"
            >
              <Megaphone className="h-4 w-4" />
              Share to Chatbot
            </Button>
          )}
        </div>
      </CardFooter>
    </Card>
  )
}
