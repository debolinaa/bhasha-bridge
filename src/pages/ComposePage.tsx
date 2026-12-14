import { useState } from 'react'
import {
  AlertCircle,
  Check,
  CheckCircle2,
  FileText,
  Info,
  Loader2,
  RefreshCw,
  Sparkles,
} from 'lucide-react'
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
    errors.title = 'Please enter a short, clear title for this announcement.'
  } else if (trimmedTitle.length < 3) {
    errors.title = 'Title should be at least 3 characters.'
  }

  if (trimmedMessage.length === 0) {
    errors.message = 'Please write the announcement message you want to share.'
  } else if (trimmedMessage.length < 15) {
    errors.message =
      'Please include a bit more detail (at least 15 characters) so the translation is clear.'
  }

  if (targetLanguages.length === 0) {
    errors.targetLanguages = 'Select at least one target language to generate.'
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
    <div className="space-y-6">
      {/* Page Header */}
      <div className="space-y-4">
        <div>
          <h1 className="text-2xl font-bold tracking-[-0.02em] text-foreground">
            Create New Announcement
          </h1>
          <p className="mt-1 text-[15px] text-muted-foreground">
            Write your message once. BhashaBridge translates and simplifies it
            for your Community Chatbot while preserving every date, location,
            fee, and contact number.
          </p>
        </div>

        {/* Hope Foundation Demo Samples Bar */}
        <div className="rounded-lg border border-border bg-card px-4 py-3 shadow-[0_1px_3px_rgba(28,36,32,0.07),0_1px_2px_rgba(28,36,32,0.04)] flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="teal" className="text-[11px]">
              Hope Foundation Demo Samples
            </Badge>
            <span className="text-xs text-muted-foreground">
              Consistent with Hope Foundation Kolkata programme details:
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {SAMPLE_ANNOUNCEMENTS.map((sample, idx) => (
              <button
                key={sample.label}
                type="button"
                disabled={isGenerating}
                onClick={() => handleLoadSample(idx)}
                className="inline-flex items-center gap-1.5 rounded-md border border-border bg-surface-subtle px-2.5 py-1.5 text-xs font-medium text-foreground hover:border-primary/50 hover:bg-primary-soft transition-colors disabled:opacity-50"
              >
                <FileText className="h-3.5 w-3.5 text-primary" />
                {sample.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* API Error Banner */}
      {errorMessage && (
        <Alert variant="destructive" role="alert">
          <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
          <div className="flex-1 space-y-2">
            <p className="font-semibold">Could not generate translations</p>
            <p className="text-sm">{errorMessage}</p>
            <div className="flex flex-wrap gap-2 pt-1">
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

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_300px] lg:items-start">
        {/* Main Composer Form */}
        <form onSubmit={handleFormSubmit} noValidate className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>1. Announcement Details</CardTitle>
              <CardDescription>
                Give your notice a clear title and choose the category that best
                fits.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              {/* Title */}
              <div className="space-y-2">
                <Label htmlFor="announcement-title">
                  Announcement Title <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="announcement-title"
                  value={title}
                  onChange={(e) => {
                    setTitle(e.target.value)
                    if (errorMessage) onDismissError()
                  }}
                  onBlur={() => setTouched((prev) => ({ ...prev, title: true }))}
                  placeholder="e.g., Free Community Eye Check-up Camp — 18 May"
                  maxLength={140}
                  disabled={isGenerating}
                  aria-invalid={Boolean(touched.title && errors.title)}
                  aria-describedby="title-help"
                  className={cn(
                    touched.title &&
                      errors.title &&
                      'border-destructive focus:border-destructive focus:ring-destructive/15',
                  )}
                />
                {touched.title && errors.title ? (
                  <p id="title-help" className="text-xs font-medium text-destructive">
                    {errors.title}
                  </p>
                ) : (
                  <p id="title-help" className="text-xs text-muted-foreground">
                    A short heading that helps staff and community members
                    recognise the topic immediately.
                  </p>
                )}
              </div>

              {/* Category */}
              <fieldset className="space-y-2.5" disabled={isGenerating}>
                <legend className="text-sm font-semibold text-foreground">
                  Category <span className="text-destructive">*</span>
                </legend>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {ANNOUNCEMENT_CATEGORIES.map((cat) => {
                    const selected = category === cat
                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setCategory(cat)}
                        aria-pressed={selected}
                        className={cn(
                          'flex items-center justify-between rounded-md border px-3 py-2.5 text-left text-sm font-medium transition-colors',
                          selected
                            ? 'border-primary bg-primary-soft text-primary'
                            : 'border-input bg-card text-foreground hover:bg-muted',
                        )}
                      >
                        <span className="truncate">{cat}</span>
                        {selected && (
                          <Check className="h-4 w-4 shrink-0 text-primary" />
                        )}
                      </button>
                    )
                  })}
                </div>
              </fieldset>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>2. Languages</CardTitle>
              <CardDescription>
                Choose the language you are writing in and select all languages
                you want ready for your Community Chatbot.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Source Language */}
              <fieldset className="space-y-2.5" disabled={isGenerating}>
                <legend className="text-sm font-semibold text-foreground">
                  Original Language <span className="text-destructive">*</span>
                </legend>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                  {SUPPORTED_LANGUAGES.map((lang) => {
                    const selected = sourceLanguage === lang.code
                    return (
                      <button
                        key={lang.code}
                        type="button"
                        onClick={() => setSourceLanguage(lang.code)}
                        aria-pressed={selected}
                        className={cn(
                          'flex items-center justify-between rounded-md border px-3.5 py-2.5 text-left transition-colors',
                          selected
                            ? 'border-primary bg-primary text-primary-foreground'
                            : 'border-input bg-card text-foreground hover:bg-muted',
                        )}
                      >
                        <div>
                          <div className="text-sm font-semibold leading-snug">
                            {lang.name}
                          </div>
                          <div
                            className={cn(
                              'text-xs',
                              lang.scriptClass,
                              selected
                                ? 'text-primary-foreground/85'
                                : 'text-muted-foreground',
                            )}
                          >
                            {lang.nativeName}
                          </div>
                        </div>
                        {selected && <Check className="h-4 w-4 shrink-0" />}
                      </button>
                    )
                  })}
                </div>
              </fieldset>

              {/* Target Languages */}
              <fieldset className="space-y-2.5" disabled={isGenerating}>
                <div className="flex items-center justify-between gap-2">
                  <legend className="text-sm font-semibold text-foreground">
                    Target Languages <span className="text-destructive">*</span>
                  </legend>
                  <button
                    type="button"
                    onClick={handleSelectAllTargets}
                    className="text-xs font-semibold text-primary hover:underline"
                  >
                    Select all 3
                  </button>
                </div>
                <p className="text-xs text-muted-foreground">
                  Select one or more languages. Including your original language
                  creates a simpler, easier-to-read version in that language too.
                </p>

                <div className="grid gap-2.5 sm:grid-cols-3">
                  {SUPPORTED_LANGUAGES.map((lang) => {
                    const checked = targetLanguages.includes(lang.code)
                    const isSameAsSource = sourceLanguage === lang.code
                    return (
                      <label
                        key={lang.code}
                        className={cn(
                          'flex cursor-pointer items-start gap-3 rounded-md border p-3.5 transition-colors',
                          checked
                            ? 'border-primary bg-primary-soft'
                            : 'border-input bg-card hover:bg-surface-subtle',
                          isGenerating && 'pointer-events-none opacity-60',
                        )}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => handleToggleTarget(lang.code)}
                          className="mt-0.5 h-4 w-4 rounded border-input accent-primary"
                        />
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="text-sm font-semibold text-foreground">
                              {lang.name}
                            </span>
                            <span
                              className={cn(
                                'text-xs text-muted-foreground',
                                lang.scriptClass,
                              )}
                            >
                              ({lang.nativeName})
                            </span>
                          </div>
                          {isSameAsSource && (
                            <Badge
                              variant="teal"
                              className="mt-1.5 text-[10.5px] px-1.5 py-0"
                            >
                              Simplified version
                            </Badge>
                          )}
                        </div>
                      </label>
                    )
                  })}
                </div>

                {touched.targetLanguages && errors.targetLanguages && (
                  <p className="text-xs font-medium text-destructive">
                    {errors.targetLanguages}
                  </p>
                )}
              </fieldset>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>3. Announcement Message</CardTitle>
              <CardDescription>
                Write naturally in {LANGUAGE_MAP[sourceLanguage].name}. You do
                not need to simplify it yourself — BhashaBridge will make it
                clear while keeping every date, venue, and number intact.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="space-y-2">
                <Label htmlFor="announcement-message">
                  Message Text <span className="text-destructive">*</span>
                </Label>
                <Textarea
                  id="announcement-message"
                  rows={7}
                  lang={sourceLanguage}
                  value={message}
                  onChange={(e) => {
                    setMessage(e.target.value)
                    if (errorMessage) onDismissError()
                  }}
                  onBlur={() =>
                    setTouched((prev) => ({ ...prev, message: true }))
                  }
                  placeholder="Write the full announcement here, including date, time, location, eligibility, and contact number..."
                  maxLength={4000}
                  disabled={isGenerating}
                  aria-invalid={Boolean(touched.message && errors.message)}
                  aria-describedby="message-meta"
                  className={cn(
                    'min-h-[180px] resize-y',
                    sourceScriptClass,
                    touched.message &&
                      errors.message &&
                      'border-destructive focus:border-destructive focus:ring-destructive/15',
                  )}
                />
                <div
                  id="message-meta"
                  className="flex flex-wrap items-center justify-between gap-2 text-xs"
                >
                  {touched.message && errors.message ? (
                    <span className="font-medium text-destructive">
                      {errors.message}
                    </span>
                  ) : (
                    <span className="text-muted-foreground">
                      Dates, times, addresses, fees, and phone numbers are
                      preserved automatically.
                    </span>
                  )}
                  <span className="text-muted-foreground tabular-nums">
                    {wordCount} {wordCount === 1 ? 'word' : 'words'} ·{' '}
                    {message.length}/4000
                  </span>
                </div>
              </div>

              <div className="flex flex-col gap-3 pt-3 sm:flex-row sm:items-center sm:justify-between border-t border-border">
                <p className="text-xs text-muted-foreground">
                  {targetLanguages.length > 0
                    ? `Will generate ${targetLanguages.length} ${
                        targetLanguages.length === 1 ? 'version' : 'versions'
                      }: ${targetLanguages
                        .map((code) => LANGUAGE_MAP[code].name)
                        .join(', ')}`
                    : 'Select at least one target language above.'}
                </p>

                <Button
                  type="submit"
                  size="lg"
                  disabled={!isFormValid || isGenerating}
                  className="w-full sm:w-auto min-w-[220px]"
                >
                  {isGenerating ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Translating &amp; Simplifying...
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-4 w-4" />
                      Generate Translations
                    </>
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>

          {isGenerating && (
            <Alert variant="info" role="status" aria-live="polite">
              <Loader2 className="h-5 w-5 shrink-0 animate-spin mt-0.5" />
              <div className="space-y-1">
                <p className="font-semibold">
                  Preparing clear translations with Gemini...
                </p>
                <p className="text-xs leading-relaxed">
                  Simplifying language and double-checking dates, locations, and
                  contact details for{' '}
                  {targetLanguages
                    .map((code) => LANGUAGE_MAP[code].name)
                    .join(', ')}
                  . This usually takes a few seconds.
                </p>
              </div>
            </Alert>
          )}
        </form>

        {/* Helpful Writing Guide Sidebar */}
        <aside className="space-y-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-primary" />
                Checklist for Clear Notices
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2.5 text-xs text-muted-foreground leading-relaxed">
              <p>Before generating, check if your message includes:</p>
              <ul className="space-y-1.5 list-disc pl-4">
                <li>Exact date, day, and start–end time</li>
                <li>Venue name and local landmark</li>
                <li>Who can attend or what documents to bring</li>
                <li>Whether it is free or has any fee</li>
                <li>A contact name and phone number</li>
              </ul>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm flex items-center gap-2">
                <Info className="h-4 w-4 text-teal" />
                Human Review First
              </CardTitle>
            </CardHeader>
            <CardContent className="text-xs text-muted-foreground leading-relaxed space-y-2">
              <p>
                BhashaBridge never publishes drafts automatically. After
                generating translations, you will review and edit each language
                card before clicking Share to Chatbot.
              </p>
              <p>
                Your announcement is saved locally in your browser history so
                you can edit, republish, or withdraw it anytime.
              </p>
            </CardContent>
          </Card>
        </aside>
      </div>
    </div>
  )
}
