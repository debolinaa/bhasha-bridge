import { useMemo, useState } from 'react'
import type {
  KnowledgeCategory,
  KnowledgeEntry,
  KnowledgeEntryStatus,
  KnowledgeFaq,
} from '@shared/assistantTypes'
import {
  BookOpen,
  CheckCircle2,
  EyeOff,
  MessageSquareText,
  Plus,
  Search,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react'
import {
  DemoControlBanner,
  type DemoLoadMode,
} from '@/components/DemoControlBanner'
import { KnowledgeEntryCard } from '@/components/KnowledgeEntryCard'
import { Alert } from '@/components/ui/alert'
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
import { KNOWLEDGE_CATEGORIES } from '@/lib/storage/assistantRepository'
import { cn } from '@/lib/utils'

interface KnowledgeBasePageProps {
  entries: KnowledgeEntry[]
  onSaveEntry: (
    entry: Omit<KnowledgeEntry, 'id' | 'createdAt' | 'updatedAt'>,
    editingId: string | null,
  ) => void
  onToggleStatus: (entryId: string) => void
  onDeleteEntry: (entryId: string) => void
  onLoadHopeDemo: (mode: DemoLoadMode) => void
  onGoToPreview: () => void
}

interface EntryFormState {
  title: string
  category: KnowledgeCategory
  status: KnowledgeEntryStatus
  description: string
  importantDates: string
  eligibility: string
  contactDetails: string
  locationAndHours: string
  instructions: string
  faqs: KnowledgeFaq[]
}

const EMPTY_FORM: EntryFormState = {
  title: '',
  category: 'Education',
  status: 'draft',
  description: '',
  importantDates: '',
  eligibility: '',
  contactDetails: '',
  locationAndHours: '',
  instructions: '',
  faqs: [],
}

export function KnowledgeBasePage({
  entries,
  onSaveEntry,
  onToggleStatus,
  onDeleteEntry,
  onLoadHopeDemo,
  onGoToPreview,
}: KnowledgeBasePageProps) {
  const [formOpen, setFormOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [form, setForm] = useState<EntryFormState>(EMPTY_FORM)
  const [formError, setFormError] = useState<string | null>(null)

  const [statusFilter, setStatusFilter] = useState<
    'all' | 'published' | 'draft'
  >('all')
  const [categoryFilter, setCategoryFilter] = useState<
    KnowledgeCategory | 'All'
  >('All')
  const [searchQuery, setSearchQuery] = useState('')

  const publishedCount = entries.filter((e) => e.status === 'published').length
  const draftCount = entries.filter((e) => e.status === 'draft').length

  const filteredEntries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return entries.filter((entry) => {
      if (statusFilter !== 'all' && entry.status !== statusFilter) return false
      if (categoryFilter !== 'All' && entry.category !== categoryFilter) {
        return false
      }
      if (!q) return true
      return (
        entry.title.toLowerCase().includes(q) ||
        entry.description.toLowerCase().includes(q) ||
        entry.category.toLowerCase().includes(q) ||
        entry.locationAndHours.toLowerCase().includes(q) ||
        entry.eligibility.toLowerCase().includes(q) ||
        entry.contactDetails.toLowerCase().includes(q)
      )
    })
  }, [entries, statusFilter, categoryFilter, searchQuery])

  const openCreateForm = () => {
    setEditingId(null)
    setForm(EMPTY_FORM)
    setFormError(null)
    setFormOpen(true)
  }

  const openEditForm = (entry: KnowledgeEntry) => {
    setEditingId(entry.id)
    setForm({
      title: entry.title,
      category: entry.category,
      status: entry.status,
      description: entry.description,
      importantDates: entry.importantDates,
      eligibility: entry.eligibility,
      contactDetails: entry.contactDetails,
      locationAndHours: entry.locationAndHours,
      instructions: entry.instructions,
      faqs: entry.faqs.map((f) => ({ ...f })),
    })
    setFormError(null)
    setFormOpen(true)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleAddFaq = () => {
    setForm((prev) => ({
      ...prev,
      faqs: [
        ...prev.faqs,
        {
          id: `faq-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          question: '',
          answer: '',
        },
      ],
    }))
  }

  const handleUpdateFaq = (
    id: string,
    field: 'question' | 'answer',
    value: string,
  ) => {
    setForm((prev) => ({
      ...prev,
      faqs: prev.faqs.map((f) => (f.id === id ? { ...f, [field]: value } : f)),
    }))
  }

  const handleRemoveFaq = (id: string) => {
    setForm((prev) => ({
      ...prev,
      faqs: prev.faqs.filter((f) => f.id !== id),
    }))
  }

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault()
    if (form.title.trim().length < 3) {
      setFormError('Please enter a title (at least 3 characters).')
      return
    }
    if (form.description.trim().length < 10) {
      setFormError(
        'Please enter a clear description (at least 10 characters) of this programme or topic.',
      )
      return
    }

    const cleanedFaqs = form.faqs
      .map((f) => ({
        ...f,
        question: f.question.trim(),
        answer: f.answer.trim(),
      }))
      .filter((f) => f.question.length > 0 && f.answer.length > 0)

    onSaveEntry(
      {
        title: form.title.trim(),
        category: form.category,
        status: form.status,
        description: form.description.trim(),
        importantDates: form.importantDates.trim(),
        eligibility: form.eligibility.trim(),
        contactDetails: form.contactDetails.trim(),
        locationAndHours: form.locationAndHours.trim(),
        instructions: form.instructions.trim(),
        faqs: cleanedFaqs,
      },
      editingId,
    )

    setFormOpen(false)
    setEditingId(null)
    setForm(EMPTY_FORM)
    setFormError(null)
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-[-0.02em] text-foreground">
            Approved Knowledge Base
          </h1>
          <p className="mt-1 text-[15px] text-muted-foreground max-w-2xl">
            Add programme details, timings, eligibility, and FAQs. Only{' '}
            <strong className="text-foreground">Published</strong> entries are
            shared with the community assistant —{' '}
            <strong className="text-foreground">Draft</strong> entries stay
            private.
          </p>
        </div>

        <div className="flex flex-wrap gap-2 shrink-0">
          <Button variant="outline" size="sm" onClick={onGoToPreview}>
            <MessageSquareText className="h-4 w-4" />
            Test in Chatbot
          </Button>
          <Button size="sm" onClick={openCreateForm}>
            <Plus className="h-4 w-4" />
            Add Knowledge Entry
          </Button>
        </div>
      </div>

      {/* Safe Demo Load / Reset Bar */}
      <DemoControlBanner entries={entries} onLoadDemo={onLoadHopeDemo} compact />

      {/* Add / Edit Form */}
      {formOpen && (
        <Card className="border-primary/40 overflow-hidden">
          <CardHeader className="border-b border-border bg-surface-subtle">
            <div className="flex items-center justify-between gap-2">
              <div>
                <CardTitle>
                  {editingId ? 'Edit Knowledge Entry' : 'New Knowledge Entry'}
                </CardTitle>
                <CardDescription>
                  Enter factual, verified information only. Leave fields blank
                  if unknown — the assistant will never guess missing details.
                </CardDescription>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label="Close form"
                onClick={() => {
                  setFormOpen(false)
                  setEditingId(null)
                }}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          </CardHeader>

          <form onSubmit={handleSubmit}>
            <CardContent className="pt-5 space-y-5">
              {formError && (
                <Alert variant="destructive" role="alert">
                  <p className="font-medium">{formError}</p>
                </Alert>
              )}

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="kb-title">
                    Programme / Entry Title{' '}
                    <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="kb-title"
                    value={form.title}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, title: e.target.value }))
                    }
                    placeholder="e.g., Free Education Support"
                    maxLength={140}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="kb-category">
                    Category <span className="text-destructive">*</span>
                  </Label>
                  <select
                    id="kb-category"
                    value={form.category}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        category: e.target.value as KnowledgeCategory,
                      }))
                    }
                    className="flex h-11 w-full rounded-md border border-input bg-card px-3.5 py-2 text-[15px] text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15"
                  >
                    {KNOWLEDGE_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Publish vs Draft Status */}
              <fieldset className="space-y-2">
                <legend className="text-sm font-semibold text-foreground">
                  Approval Status <span className="text-destructive">*</span>
                </legend>
                <div className="grid gap-2.5 sm:grid-cols-2">
                  <button
                    type="button"
                    aria-pressed={form.status === 'published'}
                    onClick={() =>
                      setForm((prev) => ({ ...prev, status: 'published' }))
                    }
                    className={cn(
                      'flex items-start gap-3 rounded-md border p-3.5 text-left transition-colors',
                      form.status === 'published'
                        ? 'border-primary bg-primary-soft'
                        : 'border-input bg-card hover:bg-surface-subtle',
                    )}
                  >
                    <CheckCircle2 className="h-4 w-4 mt-0.5 shrink-0 text-primary" />
                    <div>
                      <div className="text-sm font-semibold text-foreground">
                        Published (Approved)
                      </div>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        Available to the public chatbot for answering questions.
                      </p>
                    </div>
                  </button>

                  <button
                    type="button"
                    aria-pressed={form.status === 'draft'}
                    onClick={() =>
                      setForm((prev) => ({ ...prev, status: 'draft' }))
                    }
                    className={cn(
                      'flex items-start gap-3 rounded-md border p-3.5 text-left transition-colors',
                      form.status === 'draft'
                        ? 'border-warning-border bg-warning-bg'
                        : 'border-input bg-card hover:bg-surface-subtle',
                    )}
                  >
                    <EyeOff className="h-4 w-4 mt-0.5 shrink-0 text-warning-text" />
                    <div>
                      <div className="text-sm font-semibold text-foreground">
                        Draft (Internal Only)
                      </div>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        Saved for team review. Never sent to the chatbot.
                      </p>
                    </div>
                  </button>
                </div>
              </fieldset>

              <div className="space-y-2">
                <Label htmlFor="kb-description">
                  Information &amp; Description{' '}
                  <span className="text-destructive">*</span>
                </Label>
                <Textarea
                  id="kb-description"
                  rows={4}
                  value={form.description}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      description: e.target.value,
                    }))
                  }
                  placeholder="Describe the programme clearly, including what support is provided and whether it is free or has any verified cost..."
                  maxLength={2000}
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="kb-eligibility">
                    Eligibility Requirements
                  </Label>
                  <Input
                    id="kb-eligibility"
                    value={form.eligibility}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        eligibility: e.target.value,
                      }))
                    }
                    placeholder="e.g., Available to children aged 8–14"
                    maxLength={400}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="kb-location">
                    Location &amp; Operating Hours
                  </Label>
                  <Input
                    id="kb-location"
                    value={form.locationAndHours}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        locationAndHours: e.target.value,
                      }))
                    }
                    placeholder="e.g., Community Centre, Ward 12 · Mon–Fri, 3 PM–5 PM"
                    maxLength={400}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="kb-dates">Important Dates</Label>
                  <Input
                    id="kb-dates"
                    value={form.importantDates}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        importantDates: e.target.value,
                      }))
                    }
                    placeholder="e.g., Registration closes 28 May 2026"
                    maxLength={300}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="kb-contact">Contact Details</Label>
                  <Input
                    id="kb-contact"
                    value={form.contactDetails}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        contactDetails: e.target.value,
                      }))
                    }
                    placeholder="e.g., Call 9876543210 (Coordinator)"
                    maxLength={300}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="kb-instructions">
                  Relevant Instructions (Optional)
                </Label>
                <Textarea
                  id="kb-instructions"
                  rows={2}
                  value={form.instructions}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      instructions: e.target.value,
                    }))
                  }
                  placeholder="e.g., Documents to bring, how to register, or who to speak with at the centre..."
                  maxLength={800}
                />
              </div>

              {/* FAQs */}
              <div className="space-y-3 border-t border-border pt-4">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <Label>Frequently Asked Questions (Optional)</Label>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      Add common community questions and approved answers.
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleAddFaq}
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Add FAQ
                  </Button>
                </div>

                {form.faqs.map((faq, idx) => (
                  <div
                    key={faq.id}
                    className="rounded-md border border-border bg-surface-subtle p-3.5 space-y-2.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-muted-foreground">
                        FAQ #{idx + 1}
                      </span>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => handleRemoveFaq(faq.id)}
                        className="h-7 px-2 text-xs text-muted-foreground hover:text-destructive"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Remove
                      </Button>
                    </div>
                    <Input
                      value={faq.question}
                      onChange={(e) =>
                        handleUpdateFaq(faq.id, 'question', e.target.value)
                      }
                      placeholder="Question (e.g., Do children need to bring notebooks?)"
                      aria-label={`FAQ ${idx + 1} question`}
                    />
                    <Textarea
                      rows={2}
                      value={faq.answer}
                      onChange={(e) =>
                        handleUpdateFaq(faq.id, 'answer', e.target.value)
                      }
                      placeholder="Approved answer..."
                      aria-label={`FAQ ${idx + 1} answer`}
                    />
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-border">
                <Button type="submit" size="lg">
                  {editingId ? 'Save Changes' : 'Save Knowledge Entry'}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setFormOpen(false)
                    setEditingId(null)
                  }}
                >
                  Cancel
                </Button>
              </div>
            </CardContent>
          </form>
        </Card>
      )}

      {/* Empty State */}
      {entries.length === 0 ? (
        <Card>
          <CardContent className="p-8 sm:p-10 text-center space-y-4">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-lg bg-primary-soft text-primary">
              <BookOpen className="h-6 w-6" />
            </div>
            <div className="space-y-1.5 max-w-md mx-auto">
              <h2 className="text-lg font-semibold text-foreground">
                No knowledge entries yet
              </h2>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Add approved details about your programmes, schedules,
                eligibility, and contact numbers — or load the Hope Foundation
                demo scenario to try it immediately.
              </p>
            </div>
            <div className="flex flex-wrap justify-center gap-3 pt-1">
              <Button onClick={openCreateForm}>
                <Plus className="h-4 w-4" />
                Add First Knowledge Entry
              </Button>
              <Button variant="outline" onClick={() => onLoadHopeDemo('replace')}>
                <Sparkles className="h-4 w-4 text-primary" />
                Load Hope Foundation Demo
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        <>
          {/* Filter & Search Bar */}
          <Card>
            <CardContent className="p-4 space-y-3">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div
                  className="inline-flex rounded-md border border-border bg-surface-subtle p-0.5 self-start"
                  role="group"
                  aria-label="Filter by status"
                >
                  {(
                    [
                      ['all', `All (${entries.length})`],
                      ['published', `Published (${publishedCount})`],
                      ['draft', `Drafts (${draftCount})`],
                    ] as const
                  ).map(([val, label]) => (
                    <button
                      key={val}
                      type="button"
                      aria-pressed={statusFilter === val}
                      onClick={() => setStatusFilter(val)}
                      className={cn(
                        'rounded-sm px-3 py-1.5 text-xs font-semibold transition-colors',
                        statusFilter === val
                          ? 'bg-primary text-primary-foreground'
                          : 'text-muted-foreground hover:text-foreground',
                      )}
                    >
                      {label}
                    </button>
                  ))}
                </div>

                <div className="relative flex-1 sm:max-w-xs">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search knowledge entries..."
                    aria-label="Search knowledge base"
                    className="h-9 pl-9 text-sm"
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  aria-pressed={categoryFilter === 'All'}
                  onClick={() => setCategoryFilter('All')}
                  className={cn(
                    'rounded-md border px-2.5 py-1 text-xs font-semibold transition-colors',
                    categoryFilter === 'All'
                      ? 'border-primary bg-primary-soft text-primary'
                      : 'border-border bg-card text-muted-foreground hover:bg-muted',
                  )}
                >
                  All Categories
                </button>
                {KNOWLEDGE_CATEGORIES.map((cat) => {
                  const count = entries.filter((e) => e.category === cat).length
                  if (count === 0) return null
                  return (
                    <button
                      key={cat}
                      type="button"
                      aria-pressed={categoryFilter === cat}
                      onClick={() => setCategoryFilter(cat)}
                      className={cn(
                        'rounded-md border px-2.5 py-1 text-xs font-semibold transition-colors',
                        categoryFilter === cat
                          ? 'border-primary bg-primary-soft text-primary'
                          : 'border-border bg-card text-muted-foreground hover:bg-muted',
                      )}
                    >
                      {cat} ({count})
                    </button>
                  )
                })}
              </div>
            </CardContent>
          </Card>

          {filteredEntries.length === 0 ? (
            <Card>
              <CardContent className="p-8 text-center space-y-2">
                <p className="text-sm font-semibold text-foreground">
                  No knowledge entries match your filter
                </p>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setStatusFilter('all')
                    setCategoryFilter('All')
                    setSearchQuery('')
                  }}
                >
                  Clear filters
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-3">
              {filteredEntries.map((entry) => (
                <KnowledgeEntryCard
                  key={entry.id}
                  entry={entry}
                  onEdit={openEditForm}
                  onToggleStatus={onToggleStatus}
                  onDelete={onDeleteEntry}
                />
              ))}
            </div>
          )}
        </>
      )}
    </div>
  )
}
