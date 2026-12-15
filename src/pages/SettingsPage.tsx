import { useState } from 'react'
import { Check, Plus, Trash2, X } from 'lucide-react'
import { BhashaMascot } from '@/components/BhashaMascot'
import { Alert } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { SUPPORTED_LANGUAGES } from '@/lib/constants'
import { cn } from '@/lib/utils'
import type { AppSettings, LanguageCode } from '@/types/announcement'

interface SettingsPageProps {
  settings: AppSettings
  historyCount: number
  onSaveSettings: (next: AppSettings) => void
  onClearHistory: () => void
}

export function SettingsPage({
  settings,
  historyCount,
  onSaveSettings,
  onClearHistory,
}: SettingsPageProps) {
  const [organisationName, setOrganisationName] = useState(
    settings.organisationName,
  )
  const [defaultSourceLanguage, setDefaultSourceLanguage] =
    useState<LanguageCode>(settings.defaultSourceLanguage)
  const [defaultTargetLanguages, setDefaultTargetLanguages] = useState<
    LanguageCode[]
  >(settings.defaultTargetLanguages)
  const [protectedTerms, setProtectedTerms] = useState<string[]>(
    settings.protectedTerms,
  )
  const [termInput, setTermInput] = useState('')
  const [termFeedback, setTermFeedback] = useState<string | null>(null)
  const [savedBanner, setSavedBanner] = useState(false)
  const [confirmClear, setConfirmClear] = useState(false)

  const handleToggleTarget = (code: LanguageCode) => {
    setDefaultTargetLanguages((prev) => {
      if (prev.includes(code)) {
        if (prev.length === 1) return prev
        return prev.filter((item) => item !== code)
      }
      return [...prev, code]
    })
  }

  const handleAddTerm = () => {
    const cleaned = termInput.trim()
    if (!cleaned) {
      setTermFeedback('Enter a term, acronym, or phone number to protect.')
      return
    }
    if (cleaned.length > 80) {
      setTermFeedback('Protected terms must be 80 characters or fewer.')
      return
    }
    if (protectedTerms.some((t) => t.toLowerCase() === cleaned.toLowerCase())) {
      setTermFeedback(`"${cleaned}" is already in your protected list.`)
      return
    }
    if (protectedTerms.length >= 30) {
      setTermFeedback('You can save up to 30 protected terms.')
      return
    }
    setProtectedTerms((prev) => [...prev, cleaned])
    setTermInput('')
    setTermFeedback(null)
  }

  const handleRemoveTerm = (term: string) => {
    setProtectedTerms((prev) => prev.filter((item) => item !== term))
  }

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault()
    onSaveSettings({
      organisationName: organisationName.trim(),
      defaultSourceLanguage,
      defaultTargetLanguages:
        defaultTargetLanguages.length > 0 ? defaultTargetLanguages : ['hi', 'bn'],
      protectedTerms,
    })
    setSavedBanner(true)
    window.setTimeout(() => setSavedBanner(false), 3000)
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="space-y-1.5 border-b border-border pb-5">
        <h1 className="type-page-title text-[28px] sm:text-[32px] text-foreground">
          Workspace Settings
        </h1>
        <p className="text-[13.5px] text-muted-foreground">
          Configure organisation defaults, protected terminology, and local
          browser storage.
        </p>
      </div>

      {savedBanner && (
        <Alert variant="success" className="items-center">
          <BhashaMascot character="chitthi" mood="celebrate" size={40} />
          <p className="font-medium">
            Your preferences have been saved on this browser.
          </p>
        </Alert>
      )}

      {/* Linear/Notion Horizontal Section Layout */}
      <form onSubmit={handleSubmit} className="divide-y divide-border">
        {/* Section 1: Organisation & Language Defaults */}
        <section className="grid gap-5 py-6 first:pt-0 lg:grid-cols-[240px_minmax(0,1fr)]">
          <div className="space-y-1">
            <h2 className="text-[14px] font-semibold text-foreground">
              Organisation &amp; Languages
            </h2>
            <p className="text-[12.5px] text-muted-foreground leading-relaxed">
              Identity shown in your sidebar and official WhatsApp Chatbot
              broadcasts, plus default composer languages.
            </p>
          </div>

          <div className="rounded-[14px] border border-border bg-card p-5 space-y-5 shadow-[0_1px_3px_rgba(28,36,30,0.06)]">
            <div className="space-y-1.5 max-w-md">
              <Label htmlFor="org-name">Organisation Name</Label>
              <Input
                id="org-name"
                value={organisationName}
                onChange={(e) => setOrganisationName(e.target.value)}
                placeholder="e.g., Hope Foundation"
                maxLength={120}
              />
            </div>

            <fieldset className="space-y-2">
              <legend className="text-[12.5px] font-medium text-foreground">
                Default Original Language
              </legend>
              <div className="inline-grid grid-cols-3 gap-1 rounded-full border border-border bg-surface-subtle p-0.5 max-w-sm w-full">
                {SUPPORTED_LANGUAGES.map((lang) => {
                  const selected = defaultSourceLanguage === lang.code
                  return (
                    <button
                      key={lang.code}
                      type="button"
                      onClick={() => setDefaultSourceLanguage(lang.code)}
                      aria-pressed={selected}
                      className={cn(
                        'rounded-full py-1.5 text-[12.5px] font-medium transition-colors',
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

            <fieldset className="space-y-2">
              <legend className="text-[12.5px] font-medium text-foreground">
                Default Target Languages
              </legend>
              <div className="grid gap-2 sm:grid-cols-3 max-w-lg">
                {SUPPORTED_LANGUAGES.map((lang) => {
                  const checked = defaultTargetLanguages.includes(lang.code)
                  return (
                    <label
                      key={lang.code}
                      className={cn(
                        'flex cursor-pointer items-center gap-2.5 rounded-[6px] border px-3 py-2 transition-colors',
                        checked
                          ? 'border-sage-border bg-sage-soft/75'
                          : 'border-input bg-card hover:bg-surface-subtle',
                      )}
                    >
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
          </div>
        </section>

        {/* Section 2: Protected Terms */}
        <section className="grid gap-5 py-6 lg:grid-cols-[240px_minmax(0,1fr)]">
          <div className="space-y-1">
            <h2 className="text-[14px] font-semibold text-foreground">
              Protected Terms
            </h2>
            <p className="text-[12.5px] text-muted-foreground leading-relaxed">
              Helplines, scheme acronyms (e.g., <code>PM-JAY</code>), or names
              that must remain intact across translations.
            </p>
          </div>

          <div className="rounded-[14px] border border-border bg-card p-5 space-y-4 shadow-[0_1px_3px_rgba(28,36,30,0.06)]">
            <div className="flex gap-2 max-w-md">
              <Input
                id="protected-term-input"
                value={termInput}
                onChange={(e) => {
                  setTermInput(e.target.value)
                  if (termFeedback) setTermFeedback(null)
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault()
                    handleAddTerm()
                  }
                }}
                placeholder="e.g., 98300-41205 or Hope Foundation"
                aria-label="Add protected term"
                maxLength={80}
              />
              <Button
                type="button"
                variant="outline"
                onClick={handleAddTerm}
                disabled={!termInput.trim()}
              >
                <Plus className="h-3.5 w-3.5" />
                Add
              </Button>
            </div>

            {termFeedback && (
              <p
                className="text-[12px] font-medium text-warning-text"
                role="status"
              >
                {termFeedback}
              </p>
            )}

            {protectedTerms.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {protectedTerms.map((term) => (
                  <span
                    key={term}
                    className="inline-flex items-center gap-1.5 rounded-[5px] border border-border bg-surface-subtle py-1 pl-2.5 pr-1.5 text-[12px] font-medium text-foreground"
                  >
                    <span>{term}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveTerm(term)}
                      aria-label={`Remove protected term ${term}`}
                      className="rounded-[4px] p-0.5 text-subtle-foreground hover:bg-black/10 hover:text-foreground"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                ))}
              </div>
            )}

            <div className="border-t border-border pt-4 flex justify-end">
              <Button type="submit" size="default">
                Save Preferences
              </Button>
            </div>
          </div>
        </section>

        {/* Section 3: Supported Scripts */}
        <section className="grid gap-5 py-6 lg:grid-cols-[240px_minmax(0,1fr)]">
          <div className="space-y-1">
            <h2 className="text-[14px] font-semibold text-foreground">
              Supported Scripts
            </h2>
            <p className="text-[12.5px] text-muted-foreground leading-relaxed">
              Natural, everyday translation and conversational Q&amp;A across
              three community languages.
            </p>
          </div>

          <div className="grid sm:grid-cols-3 rounded-[14px] border border-border bg-card divide-y sm:divide-y-0 sm:divide-x divide-border shadow-[0_1px_3px_rgba(28,36,30,0.06)] overflow-hidden">
            {SUPPORTED_LANGUAGES.map((lang) => (
              <div key={lang.code} className="p-4 space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[13.5px] font-semibold text-foreground">
                    {lang.name}
                  </span>
                  <span
                    className={cn(
                      'text-[12px] font-medium text-primary',
                      lang.scriptClass,
                    )}
                  >
                    {lang.nativeName}
                  </span>
                </div>
                <p className="text-[12px] text-muted-foreground leading-relaxed">
                  {lang.description}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Section 4: Privacy & Local Browser Storage */}
        <section className="grid gap-5 py-6 lg:grid-cols-[240px_minmax(0,1fr)]">
          <div className="space-y-1">
            <h2 className="text-[14px] font-semibold text-foreground">
              Privacy &amp; Data Storage
            </h2>
            <p className="text-[12.5px] text-muted-foreground leading-relaxed">
              How Gemini requests, WhatsApp Chatbot broadcasts, and local
              prototype data are handled.
            </p>
          </div>

          <div className="rounded-[14px] border border-border bg-card divide-y divide-border shadow-[0_1px_3px_rgba(28,36,30,0.06)] overflow-hidden">
            <div className="p-5 space-y-2 text-[13px] text-muted-foreground leading-relaxed">
              <p>
                <strong className="font-medium text-foreground">
                  Human review before publishing:
                </strong>{' '}
                Draft announcements stay private until you review them and click
                Share to WhatsApp Chatbot. Automated WhatsApp Business
                broadcasting is a planned future channel and is not active in
                this MVP.
              </p>
              <p>
                <strong className="font-medium text-foreground">
                  Server-side AI keys:
                </strong>{' '}
                Translation and chat requests are handled through server
                endpoints to Google Gemini. No API keys are exposed in browser
                bundles.
              </p>
            </div>

            <div className="p-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between bg-surface-subtle/50">
              <p className="text-[13px] text-muted-foreground">
                Currently storing{' '}
                <strong className="font-semibold text-foreground">
                  {historyCount}{' '}
                  {historyCount === 1 ? 'announcement' : 'announcements'}
                </strong>{' '}
                locally in this browser.
              </p>

              {historyCount > 0 && (
                <div>
                  {!confirmClear ? (
                    <Button
                      type="button"
                      variant="destructiveOutline"
                      size="sm"
                      onClick={() => setConfirmClear(true)}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Clear History
                    </Button>
                  ) : (
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[12px] font-medium text-destructive">
                        Remove all {historyCount}?
                      </span>
                      <Button
                        type="button"
                        variant="destructive"
                        size="sm"
                        onClick={() => {
                          onClearHistory()
                          setConfirmClear(false)
                        }}
                      >
                        Yes, clear
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => setConfirmClear(false)}
                      >
                        Cancel
                      </Button>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </section>
      </form>
    </div>
  )
}
