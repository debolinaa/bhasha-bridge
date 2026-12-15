import { useCallback, useEffect, useMemo, useState } from 'react'
import type { AssistantConfig, KnowledgeEntry } from '@shared/assistantTypes'
import { ArrowLeft } from 'lucide-react'
import { AppShell } from '@/components/AppShell'
import { AssistantChat } from '@/components/AssistantChat'
import { BrandLogo } from '@/components/BrandLogo'
import type { DemoLoadMode } from '@/components/DemoControlBanner'
import { Button } from '@/components/ui/button'
import { generateTranslations, TranslationApiError } from '@/lib/api'
import {
  createHopeFoundationDemoAnnouncements,
  HOPE_FOUNDATION_PROTECTED_TERMS,
  isDemoEntryId,
  isDemoUpdateId,
} from '@/lib/demo/hopeFoundation'
import {
  createHopeFoundationDemoEntries,
  HOPE_FOUNDATION_DEMO_CONFIG,
  localAssistantRepository,
} from '@/lib/storage/assistantRepository'
import { ensureInitialDemoWorkspace } from '@/lib/storage/bootstrapDemo'
import {
  localAnnouncementRepository,
  localSettingsRepository,
} from '@/lib/storage/localStorageRepo'
import {
  applyAnnouncementStatusUpdate,
  getActiveCommunityUpdates,
} from '@/lib/updates'
import { AssistantPage } from '@/pages/AssistantPage'
import { ChatPreviewPage } from '@/pages/ChatPreviewPage'
import { CommunityUpdatesPage } from '@/pages/CommunityUpdatesPage'
import { ComposePage, type ComposeDraft } from '@/pages/ComposePage'
import { DashboardPage } from '@/pages/DashboardPage'
import { HistoryPage } from '@/pages/HistoryPage'
import { KnowledgeBasePage } from '@/pages/KnowledgeBasePage'
import { ResultsPage } from '@/pages/ResultsPage'
import { SettingsPage } from '@/pages/SettingsPage'
import type {
  Announcement,
  AnnouncementStatus,
  AppPage,
  AppSettings,
  LanguageCode,
  TranslateRequestPayload,
  TranslationItem,
} from '@/types/announcement'

function createDefaultDraft(settings: AppSettings): ComposeDraft {
  return {
    title: '',
    message: '',
    category: 'Community Events',
    sourceLanguage: settings.defaultSourceLanguage,
    targetLanguages:
      settings.defaultTargetLanguages.length > 0
        ? settings.defaultTargetLanguages
        : ['hi', 'bn'],
  }
}

function createId(prefix = 'id'): string {
  if (
    typeof crypto !== 'undefined' &&
    typeof crypto.randomUUID === 'function'
  ) {
    return crypto.randomUUID()
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`
}

function isInitialPublicChatRoute(): boolean {
  if (typeof window === 'undefined') return false
  return window.location.pathname === '/chat'
}

export function App() {
  const [settings, setSettings] = useState<AppSettings>(() => {
    ensureInitialDemoWorkspace()
    return localSettingsRepository.load()
  })
  const [announcements, setAnnouncements] = useState<Announcement[]>(() =>
    localAnnouncementRepository.list(),
  )
  const [assistantConfig, setAssistantConfig] = useState<AssistantConfig>(() =>
    localAssistantRepository.loadConfig(),
  )
  const [knowledgeEntries, setKnowledgeEntries] = useState<KnowledgeEntry[]>(
    () => localAssistantRepository.listEntries(),
  )

  // Sync live updates across tabs (e.g., admin publishes in Tab 1 while `/chat` is open in Tab 2)
  useEffect(() => {
    const syncFromStorage = () => {
      setSettings(localSettingsRepository.load())
      setAnnouncements(localAnnouncementRepository.list())
      setAssistantConfig(localAssistantRepository.loadConfig())
      setKnowledgeEntries(localAssistantRepository.listEntries())
    }

    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        syncFromStorage()
      }
    }

    window.addEventListener('storage', syncFromStorage)
    window.addEventListener('focus', syncFromStorage)
    document.addEventListener('visibilitychange', handleVisibility)

    return () => {
      window.removeEventListener('storage', syncFromStorage)
      window.removeEventListener('focus', syncFromStorage)
      document.removeEventListener('visibilitychange', handleVisibility)
    }
  }, [])

  const [publicChatMode, setPublicChatMode] = useState<boolean>(() =>
    isInitialPublicChatRoute(),
  )
  const [activePage, setActivePage] = useState<AppPage>('dashboard')
  const [activeAnnouncementId, setActiveAnnouncementId] = useState<
    string | null
  >(null)
  const [composeDraft, setComposeDraft] = useState<ComposeDraft>(() =>
    createDefaultDraft(localSettingsRepository.load()),
  )
  const [composeSessionKey, setComposeSessionKey] = useState(0)
  const [assistantSessionKey, setAssistantSessionKey] = useState(0)
  const [isGenerating, setIsGenerating] = useState(false)
  const [apiError, setApiError] = useState<string | null>(null)
  const [justSaved, setJustSaved] = useState(false)

  const activeAnnouncement =
    announcements.find((item) => item.id === activeAnnouncementId) ?? null

  const publishedKnowledgeEntries = useMemo(
    () => knowledgeEntries.filter((entry) => entry.status === 'published'),
    [knowledgeEntries],
  )

  const activeCommunityUpdates = useMemo(
    () => getActiveCommunityUpdates(announcements),
    [announcements],
  )

  const effectiveOrgName =
    settings.organisationName.trim() || assistantConfig.organisationName.trim()

  const navigate = useCallback((page: AppPage) => {
    setPublicChatMode(false)
    if (window.location.pathname === '/chat') {
      window.history.replaceState({}, '', '/')
    }
    setActivePage(page)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [])

  const openPublicChatView = useCallback(() => {
    setPublicChatMode(true)
    if (window.location.pathname !== '/chat') {
      window.history.pushState({}, '', '/chat')
    }
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [])

  const startNewAnnouncement = useCallback(() => {
    setApiError(null)
    setComposeDraft(createDefaultDraft(settings))
    setComposeSessionKey((prev) => prev + 1)
    navigate('compose')
  }, [navigate, settings])

  const handleOpenAnnouncement = useCallback(
    (announcement: Announcement) => {
      setActiveAnnouncementId(announcement.id)
      setJustSaved(false)
      navigate('results')
    },
    [navigate],
  )

  const handleEditOriginal = useCallback(
    (announcement: Announcement) => {
      setApiError(null)
      setComposeDraft({
        title: announcement.title,
        message: announcement.message,
        category: announcement.category,
        sourceLanguage: announcement.sourceLanguage,
        targetLanguages: announcement.targetLanguages,
      })
      setComposeSessionKey((prev) => prev + 1)
      navigate('compose')
    },
    [navigate],
  )

  const handleGenerateTranslations = useCallback(
    async (payload: TranslateRequestPayload) => {
      setIsGenerating(true)
      setApiError(null)

      try {
        const result = await generateTranslations({
          ...payload,
          protectedTerms: settings.protectedTerms,
        })
        const now = new Date().toISOString()

        const translations: TranslationItem[] = result.translations.map(
          (item) => {
            const combinedText = `${item.translatedTitle}\n\n${item.translatedMessage}`
            return {
              language: item.language,
              originalAiText: combinedText,
              editedText: combinedText,
              isEdited: false,
            }
          },
        )

        const newAnnouncement: Announcement = {
          id: createId('ann'),
          title: payload.title,
          message: payload.message,
          category: payload.category,
          sourceLanguage: payload.sourceLanguage,
          targetLanguages: payload.targetLanguages,
          translations,
          status: 'draft',
          createdAt: now,
          updatedAt: now,
        }

        setAnnouncements((prev) => {
          const next = [newAnnouncement, ...prev]
          localAnnouncementRepository.saveAll(next)
          return next
        })

        setActiveAnnouncementId(newAnnouncement.id)
        setJustSaved(true)
        navigate('results')
      } catch (err) {
        if (err instanceof TranslationApiError) {
          setApiError(err.message)
        } else {
          setApiError(
            'Something went wrong while generating translations. Please try again.',
          )
        }
      } finally {
        setIsGenerating(false)
      }
    },
    [navigate, settings.protectedTerms],
  )

  const handleUpdateTranslation = useCallback(
    (announcementId: string, language: LanguageCode, nextText: string) => {
      setAnnouncements((prev) => {
        const next = prev.map((announcement) => {
          if (announcement.id !== announcementId) return announcement
          return {
            ...announcement,
            updatedAt: new Date().toISOString(),
            translations: announcement.translations.map((tr) => {
              if (tr.language !== language) return tr
              return {
                ...tr,
                editedText: nextText,
                isEdited: nextText !== tr.originalAiText,
              }
            }),
          }
        })
        localAnnouncementRepository.saveAll(next)
        return next
      })
    },
    [],
  )

  const handleResetTranslation = useCallback(
    (announcementId: string, language: LanguageCode) => {
      setAnnouncements((prev) => {
        const next = prev.map((announcement) => {
          if (announcement.id !== announcementId) return announcement
          return {
            ...announcement,
            updatedAt: new Date().toISOString(),
            translations: announcement.translations.map((tr) => {
              if (tr.language !== language) return tr
              return {
                ...tr,
                editedText: tr.originalAiText,
                isEdited: false,
              }
            }),
          }
        })
        localAnnouncementRepository.saveAll(next)
        return next
      })
    },
    [],
  )

  const handleUpdateAnnouncementStatus = useCallback(
    (
      announcementId: string,
      status: AnnouncementStatus,
      options?: {
        scheduledFor?: string
        effectiveDate?: string
        expiresAt?: string
      },
    ): boolean => {
      const { updated, found } = applyAnnouncementStatusUpdate(
        announcements,
        announcementId,
        status,
        options,
      )
      if (!found) return false
      const saved = localAnnouncementRepository.saveAll(updated)
      if (!saved) return false
      setAnnouncements(updated)
      return true
    },
    [announcements],
  )

  const handleDeleteAnnouncement = useCallback(
    (id: string) => {
      setAnnouncements((prev) => {
        const next = prev.filter((item) => item.id !== id)
        localAnnouncementRepository.saveAll(next)
        return next
      })
      if (activeAnnouncementId === id) {
        setActiveAnnouncementId(null)
      }
    },
    [activeAnnouncementId],
  )

  const handleSaveSettings = useCallback((nextSettings: AppSettings) => {
    setSettings(nextSettings)
    localSettingsRepository.save(nextSettings)
  }, [])

  const handleClearHistory = useCallback(() => {
    localAnnouncementRepository.clear()
    setAnnouncements([])
    setActiveAnnouncementId(null)
  }, [])

  // Assistant & Knowledge Base handlers
  const handleSaveAssistantConfig = useCallback((next: AssistantConfig) => {
    setAssistantConfig(next)
    localAssistantRepository.saveConfig(next)
  }, [])

  const handleSaveKnowledgeEntry = useCallback(
    (
      data: Omit<KnowledgeEntry, 'id' | 'createdAt' | 'updatedAt'>,
      editingId: string | null,
    ) => {
      const now = new Date().toISOString()
      setKnowledgeEntries((prev) => {
        let next: KnowledgeEntry[]
        if (editingId) {
          next = prev.map((entry) =>
            entry.id === editingId
              ? { ...entry, ...data, updatedAt: now }
              : entry,
          )
        } else {
          const created: KnowledgeEntry = {
            ...data,
            id: createId('kb'),
            createdAt: now,
            updatedAt: now,
          }
          next = [created, ...prev]
        }
        localAssistantRepository.saveEntries(next)
        return next
      })
    },
    [],
  )

  const handleToggleKnowledgeStatus = useCallback((entryId: string) => {
    const now = new Date().toISOString()
    setKnowledgeEntries((prev) => {
      const next = prev.map((entry) =>
        entry.id === entryId
          ? {
              ...entry,
              status:
                entry.status === 'published'
                  ? ('draft' as const)
                  : ('published' as const),
              updatedAt: now,
            }
          : entry,
      )
      localAssistantRepository.saveEntries(next)
      return next
    })
  }, [])

  const handleDeleteKnowledgeEntry = useCallback((entryId: string) => {
    setKnowledgeEntries((prev) => {
      const next = prev.filter((entry) => entry.id !== entryId)
      localAssistantRepository.saveEntries(next)
      return next
    })
  }, [])

  const handleLoadHopeFoundationDemo = useCallback(
    (mode: DemoLoadMode) => {
      const demoEntries = createHopeFoundationDemoEntries()
      const demoUpdates = createHopeFoundationDemoAnnouncements()

      setKnowledgeEntries((prev) => {
        const customEntries =
          mode === 'merge' ? prev.filter((e) => !isDemoEntryId(e.id)) : []
        const next = [...customEntries, ...demoEntries]
        localAssistantRepository.saveEntries(next)
        return next
      })

      setAnnouncements((prev) => {
        const customAnnouncements = prev.filter((a) => !isDemoUpdateId(a.id))
        const next =
          mode === 'merge'
            ? [...customAnnouncements, ...demoUpdates]
            : [...demoUpdates, ...customAnnouncements]
        localAnnouncementRepository.saveAll(next)
        return next
      })

      if (mode === 'replace' || !assistantConfig.organisationName.trim()) {
        const demoConfig: AssistantConfig = {
          ...HOPE_FOUNDATION_DEMO_CONFIG,
          updatedAt: new Date().toISOString(),
        }
        setAssistantConfig(demoConfig)
        localAssistantRepository.saveConfig(demoConfig)
        setAssistantSessionKey((prev) => prev + 1)
      }

      setSettings((prev) => {
        const mergedProtected = Array.from(
          new Set([
            ...prev.protectedTerms,
            ...HOPE_FOUNDATION_PROTECTED_TERMS,
          ]),
        ).slice(0, 30)
        const nextSettings: AppSettings = {
          ...prev,
          organisationName:
            mode === 'replace' || !prev.organisationName.trim()
              ? 'Hope Foundation'
              : prev.organisationName,
          protectedTerms: mergedProtected,
        }
        localSettingsRepository.save(nextSettings)
        return nextSettings
      })
    },
    [assistantConfig.organisationName],
  )

  const handleNavigation = useCallback(
    (page: AppPage) => {
      if (page === 'compose') {
        startNewAnnouncement()
        return
      }
      navigate(page)
    },
    [navigate, startNewAnnouncement],
  )

  // Standalone public-facing beneficiary website chatbot view (/chat)
  if (publicChatMode) {
    return (
      <div className="min-h-screen portal-canvas text-foreground flex flex-col">
        <header className="sticky top-0 z-30 h-[52px] border-b border-border bg-card px-4 sm:px-6 flex items-center">
          <div className="mx-auto flex w-full max-w-3xl items-center justify-between gap-3">
            <BrandLogo subtitle={effectiveOrgName || 'WhatsApp Chatbot Assistant'} />
            <Button
              variant="outline"
              size="sm"
              onClick={() => navigate('chat-preview')}
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Workspace
            </Button>
          </div>
        </header>

        <main className="flex-1 px-3 py-4 sm:px-6 sm:py-6">
          <div className="mx-auto max-w-3xl bb-page-enter">
            <AssistantChat
              config={assistantConfig}
              publishedEntries={publishedKnowledgeEntries}
              communityUpdates={activeCommunityUpdates}
              standalone
            />
          </div>
        </main>
      </div>
    )
  }

  return (
    <AppShell
      activePage={activePage}
      onNavigate={handleNavigation}
      onOpenPublicView={openPublicChatView}
      hasActiveResult={Boolean(activeAnnouncement)}
      historyCount={announcements.length}
      publishedUpdatesCount={activeCommunityUpdates.length}
      publishedKnowledgeCount={publishedKnowledgeEntries.length}
      assistantEnabled={assistantConfig.enabled}
      organisationName={effectiveOrgName}
    >
      {activePage === 'dashboard' && (
        <DashboardPage
          announcements={announcements}
          organisationName={effectiveOrgName}
          assistantConfig={assistantConfig}
          knowledgeEntries={knowledgeEntries}
          onNavigate={handleNavigation}
          onOpenAnnouncement={handleOpenAnnouncement}
          onOpenPublicView={openPublicChatView}
          onLoadHopeDemo={handleLoadHopeFoundationDemo}
        />
      )}

      {activePage === 'updates' && (
        <CommunityUpdatesPage
          announcements={announcements}
          onCreateNew={startNewAnnouncement}
          onOpenAnnouncement={handleOpenAnnouncement}
          onUpdateStatus={handleUpdateAnnouncementStatus}
          onDeleteAnnouncement={handleDeleteAnnouncement}
          onGoToChatbot={() => navigate('chat-preview')}
        />
      )}

      {activePage === 'compose' && (
        <ComposePage
          key={composeSessionKey}
          initialDraft={composeDraft}
          isGenerating={isGenerating}
          errorMessage={apiError}
          onDismissError={() => setApiError(null)}
          onSubmit={handleGenerateTranslations}
        />
      )}

      {activePage === 'results' && (
        <ResultsPage
          key={activeAnnouncement?.id ?? 'none'}
          announcement={activeAnnouncement}
          justSaved={justSaved}
          organisationName={effectiveOrgName}
          protectedTerms={settings.protectedTerms}
          onUpdateTranslation={handleUpdateTranslation}
          onResetTranslation={handleResetTranslation}
          onUpdateAnnouncementStatus={handleUpdateAnnouncementStatus}
          onEditOriginal={handleEditOriginal}
          onCreateNew={startNewAnnouncement}
          onBackToHistory={() => navigate('updates')}
          onGoToChatbot={() => navigate('chat-preview')}
          onOpenPublicChatbot={openPublicChatView}
        />
      )}

      {activePage === 'history' && (
        <HistoryPage
          announcements={announcements}
          onOpenAnnouncement={handleOpenAnnouncement}
          onDeleteAnnouncement={handleDeleteAnnouncement}
          onCreateNew={startNewAnnouncement}
        />
      )}

      {activePage === 'assistant' && (
        <AssistantPage
          key={assistantSessionKey}
          config={assistantConfig}
          entries={knowledgeEntries}
          onSaveConfig={handleSaveAssistantConfig}
          onLoadHopeDemo={handleLoadHopeFoundationDemo}
          onGoToKnowledgeBase={() => navigate('knowledge')}
          onGoToPreview={() => navigate('chat-preview')}
          onOpenPublicView={openPublicChatView}
        />
      )}

      {activePage === 'knowledge' && (
        <KnowledgeBasePage
          entries={knowledgeEntries}
          onSaveEntry={handleSaveKnowledgeEntry}
          onToggleStatus={handleToggleKnowledgeStatus}
          onDeleteEntry={handleDeleteKnowledgeEntry}
          onLoadHopeDemo={handleLoadHopeFoundationDemo}
          onGoToPreview={() => navigate('chat-preview')}
        />
      )}

      {activePage === 'chat-preview' && (
        <ChatPreviewPage
          config={assistantConfig}
          entries={knowledgeEntries}
          communityUpdates={activeCommunityUpdates}
          onGoToKnowledgeBase={() => navigate('knowledge')}
          onGoToUpdates={() => navigate('updates')}
          onGoToAssistantSettings={() => navigate('assistant')}
          onOpenPublicView={openPublicChatView}
          onLoadHopeDemo={handleLoadHopeFoundationDemo}
        />
      )}

      {activePage === 'settings' && (
        <SettingsPage
          settings={settings}
          historyCount={announcements.length}
          onSaveSettings={handleSaveSettings}
          onClearHistory={handleClearHistory}
        />
      )}
    </AppShell>
  )
}

export default App
