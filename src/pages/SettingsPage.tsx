import { useState } from 'react'
import { Check, Info, Plus, ShieldCheck, Trash2, X } from 'lucide-react'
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
      <div>
        <h1 className="text-2xl font-bold tracking-[-0.02em] text-foreground">
          Settings
        </h1>
        <p className="mt-1 text-[15px] text-muted-foreground">
          Set your organisation&rsquo;s default languages, protected terms, and
          review how BhashaBridge handles your announcements.
        </p>
      </div>

      {savedBanner && (
        <Alert variant="success">
          <Check className="h-4 w-4 shrink-0 mt-0.5" />
          <p className="font-medium">
            Your preferences have been saved on this browser.
          </p>
        </Alert>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Organisation &amp; Language Defaults</CardTitle>
            <CardDescription>
              Pre-fill your preferred languages whenever you create a new
              announcement.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2 max-w-md">
              <Label htmlFor="org-name">Organisation Name (Optional)</Label>
              <Input
                id="org-name"
                value={organisationName}
                onChange={(e) => setOrganisationName(e.target.value)}
                placeholder="e.g., Asha Community Foundation"
                maxLength={120}
              />
              <p className="text-xs text-muted-foreground">
                Displayed in your sidebar, dashboard welcome banner, and
                official Community Chatbot broadcasts.
              </p>
            </div>

            <fieldset className="space-y-2.5">
              <legend className="text-sm font-semibold text-foreground">
                Default Original Language
              </legend>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-3 max-w-xl">
                {SUPPORTED_LANGUAGES.map((lang) => {
                  const selected = defaultSourceLanguage === lang.code
                  return (
                    <button
                      key={lang.code}
                      type="button"
                      onClick={() => setDefaultSourceLanguage(lang.code)}
                      aria-pressed={selected}
                      className={cn(
                        'flex items-center justify-between rounded-md border px-3.5 py-2.5 text-left transition-colors',
                        selected
                          ? 'border-primary bg-primary text-primary-foreground'
                          : 'border-input bg-card text-foreground hover:bg-muted',
                      )}
                    >
                      <div>
                        <div className="text-sm font-semibold">{lang.name}</div>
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

            <fieldset className="space-y-2.5">
              <legend className="text-sm font-semibold text-foreground">
                Default Target Languages
              </legend>
              <p className="text-xs text-muted-foreground">
                Choose the languages your community most often reads in the
                Community Chatbot. At least one language must remain selected.
              </p>
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3 max-w-xl">
                {SUPPORTED_LANGUAGES.map((lang) => {
                  const checked = defaultTargetLanguages.includes(lang.code)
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
                        onChange={() => handleToggleTarget(lang.code)}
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

            {/* Protected Terms / Do-Not-Translate Check */}
            <div className="space-y-2.5 max-w-xl pt-2 border-t border-border">
              <Label htmlFor="protected-term-input">
                Protected Terms / Do-Not-Alter List (Optional)
              </Label>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Add helpline numbers, official scheme acronyms (e.g.,{' '}
                <code>PM-JAY</code>), or exact codes that should stay intact in
                translations. BhashaBridge flags a reminder if any protected
                term disappears during translation.
              </p>
              <div className="flex gap-2">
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
                  placeholder="e.g., 98765-43210 or Hope Foundation"
                  maxLength={80}
                />
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleAddTerm}
                  disabled={!termInput.trim()}
                >
                  <Plus className="h-4 w-4" />
                  Add
                </Button>
              </div>
              {termFeedback && (
                <p className="text-xs font-medium text-warning-text" role="status">
                  {termFeedback}
                </p>
              )}
              {protectedTerms.length > 0 && (
                <div className="flex flex-wrap gap-2 pt-1">
                  {protectedTerms.map((term) => (
                    <Badge
                      key={term}
                      variant="secondary"
                      className="gap-1.5 py-1 pl-2.5 pr-1.5 text-xs"
                    >
                      <span>{term}</span>
                      <button
                        type="button"
                        onClick={() => handleRemoveTerm(term)}
                        aria-label={`Remove protected term ${term}`}
                        className="rounded-xs p-0.5 hover:bg-black/10"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </Badge>
                  ))}
                </div>
              )}
            </div>

            <div className="pt-2">
              <Button type="submit">Save Preferences</Button>
            </div>
          </CardContent>
        </Card>
      </form>

      {/* Supported Languages Info */}
      <Card>
        <CardHeader>
          <CardTitle>Supported Languages (MVP)</CardTitle>
          <CardDescription>
            BhashaBridge translates and simplifies messages into natural,
            everyday language across three scripts.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-3 sm:grid-cols-3">
            {SUPPORTED_LANGUAGES.map((lang) => (
              <div
                key={lang.code}
                className="rounded-md border border-border bg-surface-subtle p-4 space-y-1"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-foreground">
                    {lang.name}
                  </span>
                  <Badge variant="secondary" className={lang.scriptClass}>
                    {lang.nativeName}
                  </Badge>
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  {lang.description}
                </p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* About & Local Storage */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <ShieldCheck className="h-4 w-4 text-primary" />
              Privacy &amp; Chatbot Publishing
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2.5 text-sm text-muted-foreground leading-relaxed">
            <p>
              <strong className="text-foreground">Human-in-the-loop:</strong>{' '}
              Draft announcements remain private until you review them and click
              Share to Chatbot. Automated WhatsApp Business broadcasting is a
              planned future channel and is not active in this MVP.
            </p>
            <p>
              <strong className="text-foreground">Secure AI processing:</strong>{' '}
              Translation requests are sent securely through the server API to
              Google Gemini. No API keys are stored in the browser.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Info className="h-4 w-4 text-teal" />
              Local Browser Storage
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-sm text-muted-foreground leading-relaxed">
            <p>
              You currently have{' '}
              <strong className="text-foreground">
                {historyCount}{' '}
                {historyCount === 1 ? 'announcement' : 'announcements'}
              </strong>{' '}
              saved locally in this browser.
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
                    <Trash2 className="h-4 w-4" />
                    Clear Saved History
                  </Button>
                ) : (
                  <div className="rounded-md border border-destructive-border bg-destructive-bg p-3 space-y-2.5">
                    <p className="text-xs font-semibold text-destructive">
                      Remove all {historyCount} saved announcements from this
                      browser? This cannot be undone.
                    </p>
                    <div className="flex flex-wrap gap-2">
                      <Button
                        type="button"
                        variant="destructive"
                        size="sm"
                        onClick={() => {
                          onClearHistory()
                          setConfirmClear(false)
                        }}
                      >
                        Yes, clear all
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
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
