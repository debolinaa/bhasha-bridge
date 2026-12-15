import { useState } from 'react'
import {
  AlertCircle,
  Check,
  FileText,
  Loader2,
  RefreshCw,
  Sparkles,
} from 'lucide-react'
import { BhashaMascot } from '@/components/BhashaMascot'
import { Alert } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import {
  ANNOUNCEMENT_CATEGORIES,
  LANGUAGE_MAP,
  SAMPLE_ANNOUNCEMENTS,
  SUPPORTED_LANGUAGES,
} from '@/lib/constants'
import { cn } from '@/lib/utils'
import type {
  AnnouncementCategory,
  LanguageCode,
  TranslateRequestPayload,
} from '@/types/announcement'

export interface ComposeDraft {
  title: string
  message: string
  category: AnnouncementCategory
  sourceLanguage: LanguageCode
  targetLanguages: LanguageCode[]
}

interface ComposePageProps {
  initialDraft: ComposeDraft
  isGenerating: boolean
  errorMessage: string | null
  onDismissError: () => void
  onSubmit: (payload: TranslateRequestPayload) => Promise<void>
}

interface FormErrors {
  title?: string
  message?: string
  targetLanguages?: string
}

export function ComposePage({
  initialDraft,
  isGenerating,
  errorMessage,
  onDismissError,
  onSubmit,
}: ComposePageProps) {
  const [title, setTitle] = useState(initialDraft.title)
  const [message, setMessage] = useState(initialDraft.message)
  const [category, setCategory] = useState<AnnouncementCategory>(
    initialDraft.category,
  )
  const [sourceLanguage, setSourceLanguage] = useState<LanguageCode>(
    initialDraft.sourceLanguage,
  )
  const [targetLanguages, setTargetLanguages] = useState<LanguageCode[]>(
    initialDraft.targetLanguages,
  )
  const [touched, setTouched] = useState<Record<string, boolean>>({})

  const trimmedTitle = title.trim()
  const trimmedMessage = message.trim()

  const errors: FormErrors = {}
  if (trimmedTitle.length === 0) {
    errors.title = 'Enter a short, clear title for this announcement.'
  } else if (trimmedTitle.length < 3) {
    errors.title = 'Title should be at least 3 characters.'
  }

  if (trimmedMessage.length === 0) {
    errors.message = 'Write the announcement message you want to translate.'
  } else if (trimmedMessage.length < 15) {
    errors.message =
      'Include a bit more detail (at least 15 characters) for an accurate translation.'
  }

  if (targetLanguages.length === 0) {
    errors.targetLanguages = 'Select at least one target language.'
  }

  const isFormValid =
    !errors.title && !errors.message && !errors.targetLanguages

  const handleToggleTarget = (code: LanguageCode) => {
    setTouched((prev) => ({ ...prev, targetLanguages: true }))
    setTargetLanguages((prev) =>
      prev.includes(code)
        ? prev.filter((item) => item !== code)
        : [...prev, code],
    )
  }

  const handleSelectAllTargets = () => {
    setTouched((prev) => ({ ...prev, targetLanguages: true }))
    setTargetLanguages(SUPPORTED_LANGUAGES.map((l) => l.code))
  }

  const handleLoadSample = (index: number) => {
    const sample = SAMPLE_ANNOUNCEMENTS[index]
    if (!sample) return
    onDismissError()
    setTitle(sample.title)
    setCategory(sample.category)
    setSourceLanguage(sample.sourceLanguage)
    setTargetLanguages(sample.targetLanguages)
    setMessage(sample.message)
    setTouched({})
  }

  const handleFormSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    setTouched({ title: true, message: true, targetLanguages: true })
    if (!isFormValid || isGenerating) return

    await onSubmit({
      title: trimmedTitle,
      message: trimmedMessage,
      category,
      sourceLanguage,
      targetLanguages,
    })
  }

  const wordCount = trimmedMessage
    ? trimmedMessage.split(/\s+/).filter(Boolean).length
    : 0
  const sourceScriptClass = LANGUAGE_MAP[sourceLanguage].scriptClass

  return (
    <div className="space-y-5">
      {/* Header + Compact Sample Loader */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1.5">
          <h1 className="type-page-title text-[28px] sm:text-[32px] text-foreground">
            New Announcement
          </h1>
          <p className="text-[13.5px] text-muted-foreground">
            Write once in plain language. Gemini translates and simplifies while
            preserving every date, venue, amount, and contact number.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 shrink-0">
          <span className="text-[11.5px] font-medium text-subtle-foreground mr-0.5">
            Load sample:
          </span>
          {SAMPLE_ANNOUNCEMENTS.map((sample, idx) => (
            <button
              key={sample.label}
              type="button"
              disabled={isGenerating}
              onClick={() => handleLoadSample(idx)}
              className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1 text-[12px] font-medium text-foreground shadow-[0_1px_1px_rgba(28,36,30,0.04)] transition-colors hover:border-sage-border hover:bg-primary-soft hover:text-primary disabled:opacity-50"
            >
              <FileText className="h-3 w-3 text-primary" />
              {sample.label}
            </button>
          ))}
        </div>
      </div>

      {/* API Error Banner */}
      {errorMessage && (
        <Alert variant="destructive" role="alert">
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
          <div className="flex-1 space-y-2">
            <p className="font-semibold">Could not generate translations</p>
            <p className="text-[13px]">{errorMessage}</p>
            <div className="flex flex-wrap gap-2 pt-0.5">
              <Button
                type="button"
                variant="destructiveOutline"
                size="sm"
                onClick={() => {
                  if (isFormValid && !isGenerating) {
                    void onSubmit({
                      title: trimmedTitle,
                      message: trimmedMessage,
                      category,
                      sourceLanguage,
                      targetLanguages,
                    })
                  }
                }}
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Try Again
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={onDismissError}
              >
                Dismiss
              </Button>
            </div>
          </div>
        </Alert>
      )}

      {/* Notion-style Document Canvas + Linear Properties Rail */}
      <form
        onSubmit={handleFormSubmit}
        noValidate
        className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_292px] items-start"
      >
        {/* Left: Clean Document Composer */}
        <div className="space-y-4 min-w-0">
          <div className="rounded-[14px] border border-border bg-card shadow-[0_1px_3px_rgba(28,36,30,0.06)] overflow-hidden">
            {/* Document Title Input */}
            <div className="border-b border-border px-5 py-4">
              <label htmlFor="announcement-title" className="sr-only">
                Announcement Title
              </label>
              <input
                id="announcement-title"
                type="text"
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value)
                  if (errorMessage) onDismissError()
                }}
                onBlur={() => setTouched((prev) => ({ ...prev, title: true }))}
                placeholder="Announcement title (e.g., Free Community Eye Check-up Camp)"
                maxLength={140}
                disabled={isGenerating}
                aria-invalid={Boolean(touched.title && errors.title)}
                className="w-full bg-transparent text-[18px] font-semibold tracking-[-0.02em] text-foreground placeholder:text-subtle-foreground focus:outline-none disabled:opacity-50"
              />
              {touched.title && errors.title && (
                <p className="mt-1.5 text-[12px] font-medium text-destructive">
                  {errors.title}
                </p>
              )}
            </div>

            {/* Document Body Textarea */}
            <div className="px-5 py-4">
              <label htmlFor="announcement-message" className="sr-only">
                Announcement Message
              </label>
              <textarea
                id="announcement-message"
                rows={10}
                lang={sourceLanguage}
                value={message}
                onChange={(e) => {
                  setMessage(e.target.value)
                  if (errorMessage) onDismissError()
                }}
                onBlur={() =>
                  setTouched((prev) => ({ ...prev, message: true }))
                }
                placeholder={`Write your announcement in ${LANGUAGE_MAP[sourceLanguage].name} — include date, time, venue, eligibility, fee details, and contact number...`}
                maxLength={4000}
                disabled={isGenerating}
                aria-invalid={Boolean(touched.message && errors.message)}
                className={cn(
                  'w-full min-h-[260px] resize-y bg-transparent text-[14.5px] text-foreground placeholder:text-subtle-foreground focus:outline-none disabled:opacity-50',
                  sourceScriptClass,
                )}
              />
              {touched.message && errors.message && (
                <p className="mt-1.5 text-[12px] font-medium text-destructive">
                  {errors.message}
                </p>
              )}
            </div>

            {/* Document Footer Action Bar */}
            <div className="flex flex-col gap-3 border-t border-border bg-surface-subtle px-5 py-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-wrap items-center gap-2 text-[12px] text-muted-foreground tabular-nums">
                <span>
                  {wordCount} {wordCount === 1 ? 'word' : 'words'}
                </span>
                <span className="text-subtle-foreground">·</span>
                <span>{message.length}/4000</span>
                {targetLanguages.length > 0 && (
                  <>
                    <span className="text-subtle-foreground">·</span>
                    <span>
                      Output:{' '}
                      <strong className="font-medium text-foreground">
                        {targetLanguages
                          .map((c) => LANGUAGE_MAP[c].name)
                          .join(', ')}
                      </strong>
                    </span>
                  </>
                )}
              </div>

              <Button
                type="submit"
                size="default"
                disabled={!isFormValid || isGenerating}
                className="w-full sm:w-auto"
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    Generating...
                  </>
                ) : (
                  <>
                    <Sparkles className="h-3.5 w-3.5" />
                    Generate Translations
                  </>
                )}
              </Button>
            </div>
          </div>

          {isGenerating && (
            <Alert variant="info" role="status" aria-live="polite" className="items-center">
              <BhashaMascot character="chitthi" mood="thinking" size={46} />
              <div className="space-y-0.5">
                <p className="font-medium">
                  Translating and simplifying with Gemini...
                </p>
                <p className="text-[12.5px] opacity-90">
                  Verifying dates, venues, amounts, and contact numbers for{' '}
                  {targetLanguages
                    .map((code) => LANGUAGE_MAP[code].name)
                    .join(', ')}
                  .
                </p>
              </div>
            </Alert>
          )}
        </div>

        {/* Right: Properties Inspector */}
        <aside className="rounded-[14px] border border-chat-broadcast-border/80 bg-card shadow-[0_1px_3px_rgba(28,36,30,0.06)] divide-y divide-border overflow-hidden lg:sticky lg:top-[72px]">
          <div className="bg-primary-soft/65 px-4 py-2.5">
            <p className="text-[12px] font-semibold text-primary">
              Announcement Settings
            </p>
          </div>
          {/* Category */}
          <div className="p-4 space-y-2">
            <label
              htmlFor="compose-category"
              className="block text-[11.5px] font-medium uppercase tracking-[0.04em] text-subtle-foreground"
            >
              Category
            </label>
            <select
              id="compose-category"
              value={category}
              disabled={isGenerating}
              onChange={(e) =>
                setCategory(e.target.value as AnnouncementCategory)
              }
              className="h-9 w-full rounded-[8px] border border-input bg-card px-2.5 text-[13px] font-medium text-foreground focus:border-primary focus:outline-none focus:ring-[3px] focus:ring-primary/14"
            >
              {ANNOUNCEMENT_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          {/* Original Language */}
          <fieldset className="p-4 space-y-2" disabled={isGenerating}>
            <legend className="text-[11.5px] font-medium uppercase tracking-[0.04em] text-subtle-foreground">
              Original Language
            </legend>
            <div className="grid grid-cols-3 gap-1 rounded-full border border-border bg-surface-subtle p-0.5">
              {SUPPORTED_LANGUAGES.map((lang) => {
                const selected = sourceLanguage === lang.code
                return (
                  <button
                    key={lang.code}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => setSourceLanguage(lang.code)}
                    className={cn(
                      'rounded-full py-1.5 text-[12px] font-medium transition-colors',
                      selected
                        ? 'bg-card text-primary shadow-[0_1px_2px_rgba(20,30,24,0.08)]'
                        : 'text-muted-foreground hover:text-foreground',
                    )}
                  >
                    {lang.name}
                  </button>
                )
              })}
            </div>
          </fieldset>

          {/* Target Languages */}
          <fieldset className="p-4 space-y-2.5" disabled={isGenerating}>
            <div className="flex items-center justify-between gap-2">
              <legend className="text-[11.5px] font-medium uppercase tracking-[0.04em] text-subtle-foreground">
                Target Languages
              </legend>
              <button
                type="button"
                onClick={handleSelectAllTargets}
                className="text-[11.5px] font-medium text-primary hover:underline"
              >
                Select all
              </button>
            </div>

            <div className="space-y-1.5">
              {SUPPORTED_LANGUAGES.map((lang) => {
                const checked = targetLanguages.includes(lang.code)
                const isSameAsSource = sourceLanguage === lang.code
                return (
                  <label
                    key={lang.code}
                    className={cn(
                      'flex cursor-pointer items-center justify-between gap-2 rounded-[6px] border px-2.5 py-2 transition-colors',
                      checked
                        ? 'border-sage-border bg-sage-soft/75'
                        : 'border-border bg-card hover:bg-surface-subtle',
                      isGenerating && 'pointer-events-none opacity-60',
                    )}
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => handleToggleTarget(lang.code)}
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
                      <span className="text-[13px] font-medium text-foreground">
                        {lang.name}
                      </span>
                      {lang.nativeName !== lang.name && (
                        <span
                          className={cn(
                            'text-[12px] text-muted-foreground',
                            lang.scriptClass,
                          )}
                        >
                          {lang.nativeName}
                        </span>
                      )}
                    </span>
                    {isSameAsSource && (
                      <span className="text-[10.5px] font-medium text-primary shrink-0">
                        Simplified
                      </span>
                    )}
                  </label>
                )
              })}
            </div>

            {touched.targetLanguages && errors.targetLanguages && (
              <p className="text-[12px] font-medium text-destructive">
                {errors.targetLanguages}
              </p>
            )}
          </fieldset>

          {/* Compact Quality Checklist */}
          <div className="p-4 space-y-2 text-[12px] text-muted-foreground">
            <p className="text-[11.5px] font-medium uppercase tracking-[0.04em] text-subtle-foreground">
              Review Workflow
            </p>
            <ul className="space-y-1.5 leading-relaxed">
              <li>• Include exact date, time, venue, and helpline.</li>
              <li>• Drafts stay private until you click Share to WhatsApp Chatbot.</li>
              <li>• Factual checks verify numbers &amp; dates automatically.</li>
            </ul>
          </div>
        </aside>
      </form>
    </div>
  )
}
