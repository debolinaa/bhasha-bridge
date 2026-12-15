import { useMemo, useState } from 'react'
import type {
  KnowledgeCategory,
  KnowledgeEntry,
  KnowledgeEntryStatus,
  KnowledgeFaq,
} from '@shared/assistantTypes'
import {
  CheckCircle2,
  EyeOff,
  MessageSquareText,
  Plus,
  Search,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react'
import { BhashaMascot } from '@/components/BhashaMascot'
import {
  DemoControlBanner,
  type DemoLoadMode,
} from '@/components/DemoControlBanner'
import { KnowledgeEntryCard } from '@/components/KnowledgeEntryCard'
import { Alert } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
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
  const totalFaqs = entries.reduce((sum, e) => sum + e.faqs.length, 0)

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
      setFormError('Enter a title (at least 3 characters).')
      return
    }
    if (form.description.trim().length < 10) {
      setFormError(
        'Enter a clear description (at least 10 characters) of this programme or topic.',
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

  const statusTabs = [
    { id: 'all' as const, label: 'All Entries', count: entries.length },
    { id: 'published' as const, label: 'Published', count: publishedCount },
    { id: 'draft' as const, label: 'Drafts', count: draftCount },
  ]

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1.5">
          <h1 className="type-page-title text-[28px] sm:text-[32px] text-foreground">
            Knowledge Base
          </h1>
          <p className="text-[13.5px] text-muted-foreground max-w-2xl">
            Manage verified programme records and FAQs ({totalFaqs} total FAQs).
            Only <strong className="font-medium text-foreground">Published</strong>{' '}
            entries are sent to the public assistant.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <Button variant="outline" size="sm" onClick={onGoToPreview}>
            <MessageSquareText className="h-3.5 w-3.5" />
            Test in WhatsApp Chatbot
          </Button>
          <Button size="sm" onClick={openCreateForm}>
            <Plus className="h-3.5 w-3.5" />
            Add Entry
          </Button>
        </div>
      </div>

      {/* Quiet Demo Control Strip */}
      <DemoControlBanner entries={entries} onLoadDemo={onLoadHopeDemo} compact />

      {/* Add / Edit Entry Form */}
      {formOpen && (
        <div className="rounded-[14px] border border-chat-broadcast-border bg-card shadow-[0_2px_8px_rgba(28,36,30,0.07)] overflow-hidden">
          <div className="flex items-center justify-between gap-3 border-b border-sage-border/75 bg-primary-soft/65 px-5 py-3.5">
            <div>
              <h2 className="text-[14.5px] font-semibold text-foreground">
                {editingId ? 'Edit Knowledge Entry' : 'New Knowledge Entry'}
              </h2>
              <p className="text-[12px] text-muted-foreground">
                Enter verified facts only. Leave unknown fields blank — the
                assistant will never invent missing details.
              </p>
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

          <form onSubmit={handleSubmit}>
            <div className="p-5 space-y-5">
              {formError && (
                <Alert variant="destructive" role="alert">
                  <p className="font-medium">{formError}</p>
                </Alert>
              )}

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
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

                <div className="space-y-1.5">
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
                    className="flex h-9 w-full rounded-[6px] border border-input bg-card px-2.5 text-[13.5px] text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/12"
                  >
                    {KNOWLEDGE_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Publish vs Draft Toggle */}
              <fieldset className="space-y-2">
                <legend className="text-[12.5px] font-medium text-foreground">
                  Visibility <span className="text-destructive">*</span>
                </legend>
                <div className="grid gap-2.5 sm:grid-cols-2">
                  <button
                    type="button"
                    aria-pressed={form.status === 'published'}
                    onClick={() =>
                      setForm((prev) => ({ ...prev, status: 'published' }))
                    }
                    className={cn(
                      'flex items-start gap-2.5 rounded-[6px] border p-3 text-left transition-colors',
                      form.status === 'published'
                        ? 'border-sage-border bg-sage-soft/75'
                        : 'border-input bg-card hover:bg-surface-subtle',
                    )}
                  >
                    <CheckCircle2 className="h-4 w-4 mt-0.5 shrink-0 text-primary" />
                    <div>
                      <div className="text-[13px] font-semibold text-foreground">
                        Published (Approved)
                      </div>
                      <p className="text-[12px] text-muted-foreground mt-0.5">
                        Available to the Public WhatsApp Chatbot for answering questions.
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
                      'flex items-start gap-2.5 rounded-[6px] border p-3 text-left transition-colors',
                      form.status === 'draft'
                        ? 'border-warning-border bg-warning-bg'
                        : 'border-input bg-card hover:bg-surface-subtle',
                    )}
                  >
                    <EyeOff className="h-4 w-4 mt-0.5 shrink-0 text-warning-text" />
                    <div>
                      <div className="text-[13px] font-semibold text-foreground">
                        Draft (Internal Only)
                      </div>
                      <p className="text-[12px] text-muted-foreground mt-0.5">
                        Saved for team review. Never exposed to the WhatsApp Chatbot.
                      </p>
                    </div>
                  </button>
                </div>
              </fieldset>

              <div className="space-y-1.5">
                <Label htmlFor="kb-description">
                  Description <span className="text-destructive">*</span>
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
                  placeholder="Describe what support is provided, who it serves, and verified fee details..."
                  maxLength={2000}
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="kb-eligibility">Eligibility</Label>
                  <Input
                    id="kb-eligibility"
                    value={form.eligibility}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        eligibility: e.target.value,
                      }))
                    }
                    placeholder="e.g., Children aged 8–14"
                    maxLength={400}
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="kb-location">Location &amp; Hours</Label>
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

                <div className="space-y-1.5">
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

                <div className="space-y-1.5">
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

              <div className="space-y-1.5">
                <Label htmlFor="kb-instructions">
                  Instructions (Optional)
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
                  placeholder="Documents to bring, registration process, or coordinator notes..."
                  maxLength={800}
                />
              </div>

              {/* FAQs Editor */}
              <div className="space-y-3 border-t border-border pt-4">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="text-[13px] font-semibold text-foreground">
                      Frequently Asked Questions ({form.faqs.length})
                    </p>
                    <p className="text-[12px] text-muted-foreground">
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
                    className="rounded-[6px] border border-border bg-surface-subtle p-3 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11.5px] font-medium text-muted-foreground">
                        FAQ #{idx + 1}
                      </span>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => handleRemoveFaq(faq.id)}
                        className="h-6 px-2 text-[11.5px] text-muted-foreground hover:text-destructive"
                      >
                        <Trash2 className="h-3 w-3" />
                        Remove
                      </Button>
                    </div>
                    <Input
                      value={faq.question}
                      onChange={(e) =>
                        handleUpdateFaq(faq.id, 'question', e.target.value)
                      }
                      placeholder="Question..."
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
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2 border-t border-border bg-surface-subtle px-5 py-3.5">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  setFormOpen(false)
                  setEditingId(null)
                }}
              >
                Cancel
              </Button>
              <Button type="submit" size="sm">
                {editingId ? 'Save Changes' : 'Save Entry'}
              </Button>
            </div>
          </form>
        </div>
      )}

      {/* Empty State */}
      {entries.length === 0 ? (
        <div className="rounded-[14px] border border-border bg-card px-6 py-12 text-center space-y-3 shadow-[0_1px_3px_rgba(28,36,30,0.06)]">
          <div className="mx-auto flex justify-center">
            <BhashaMascot character="pothi" mood="idle" size={82} />
          </div>
          <div className="space-y-1 max-w-md mx-auto">
            <h2 className="text-[15px] font-semibold text-foreground">
              No knowledge entries yet
            </h2>
            <p className="text-[13px] text-muted-foreground leading-relaxed">
              Add approved details about your programmes, schedules,
              eligibility, and contacts — or load the Hope Foundation demo.
            </p>
          </div>
          <div className="flex flex-wrap justify-center gap-2 pt-1">
            <Button size="sm" onClick={openCreateForm}>
              <Plus className="h-3.5 w-3.5" />
              Add First Entry
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => onLoadHopeDemo('replace')}
            >
              <Sparkles className="h-3.5 w-3.5 text-primary" />
              Load Hope Foundation Demo
            </Button>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Friendly Pill Status Filter Bar */}
          <div
            className="inline-flex flex-wrap items-center gap-1 rounded-full border border-border bg-card p-1 shadow-[0_1px_2px_rgba(28,36,30,0.04)]"
            role="tablist"
            aria-label="Filter knowledge base by status"
          >
            {statusTabs.map((tab) => {
              const active = statusFilter === tab.id
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setStatusFilter(tab.id)}
                  className={cn(
                    'inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1 text-[12.5px] font-medium transition-colors',
                    active
                      ? 'bg-primary-soft text-primary font-semibold'
                      : 'text-muted-foreground hover:bg-surface-subtle hover:text-foreground',
                  )}
                >
                  <span>{tab.label}</span>
                  <span
                    className={cn(
                      'text-[11px] tabular-nums',
                      active
                        ? 'font-semibold text-primary'
                        : 'text-subtle-foreground',
                    )}
                  >
                    {tab.count}
                  </span>
                </button>
              )
            })}
          </div>

          {/* Search + Category Select Row */}
          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative flex-1 sm:max-w-xs">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-subtle-foreground" />
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search programmes, locations, contacts..."
                aria-label="Search knowledge base"
                className="pl-8.5"
              />
            </div>

            <div className="flex items-center gap-2">
              <label
                htmlFor="kb-category-filter"
                className="text-[12px] font-medium text-muted-foreground shrink-0"
              >
                Category
              </label>
              <select
                id="kb-category-filter"
                value={categoryFilter}
                onChange={(e) =>
                  setCategoryFilter(
                    e.target.value as KnowledgeCategory | 'All',
                  )
                }
                className="h-9 rounded-[8px] border border-input bg-card px-2.5 text-[13px] text-foreground focus:border-primary focus:outline-none focus:ring-[3px] focus:ring-primary/14"
              >
                <option value="All">All categories</option>
                {KNOWLEDGE_CATEGORIES.map((cat) => {
                  const count = entries.filter((e) => e.category === cat).length
                  if (count === 0) return null
                  return (
                    <option key={cat} value={cat}>
                      {cat} ({count})
                    </option>
                  )
                })}
              </select>
            </div>
          </div>

          {/* Hairline-Divided Notion-style Directory */}
          {filteredEntries.length === 0 ? (
            <div className="rounded-[14px] border border-border bg-card p-8 text-center space-y-2.5 shadow-[0_1px_3px_rgba(28,36,30,0.06)]">
              <p className="text-[13.5px] font-medium text-foreground">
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
            </div>
          ) : (
            <div className="rounded-[14px] border border-border bg-card shadow-[0_1px_3px_rgba(28,36,30,0.06)] divide-y divide-border overflow-hidden">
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
        </div>
      )}
    </div>
  )
}
