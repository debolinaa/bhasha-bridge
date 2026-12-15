import { useEffect, useState } from 'react'
import {
  BookOpen,
  Bot,
  ChevronRight,
  Clock,
  ExternalLink,
  Home,
  Languages,
  Megaphone,
  Menu,
  MessageSquareText,
  PenSquare,
  Settings,
  X,
} from 'lucide-react'
import { BrandLogo } from '@/components/BrandLogo'
import { LivingDoodleLayer } from '@/components/LivingDoodleLayer'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import type { AppPage } from '@/types/announcement'

interface AppShellProps {
  activePage: AppPage
  onNavigate: (page: AppPage) => void
  onOpenPublicView: () => void
  hasActiveResult: boolean
  historyCount: number
  publishedUpdatesCount: number
  publishedKnowledgeCount: number
  assistantEnabled: boolean
  organisationName?: string
  children: React.ReactNode
}

interface NavItem {
  id: AppPage
  label: string
  icon: typeof Home
  count?: number
}

interface NavGroup {
  heading?: string
  items: NavItem[]
}

const PAGE_BREADCRUMBS: Record<AppPage, { section?: string; title: string }> = {
  dashboard: { title: 'Dashboard' },
  updates: { section: 'Communication Studio', title: 'Community Updates' },
  compose: { section: 'Communication Studio', title: 'New Announcement' },
  results: { section: 'Communication Studio', title: 'Review & Share' },
  history: { section: 'Communication Studio', title: 'History' },
  assistant: { section: 'WhatsApp Chatbot Assistant', title: 'Assistant Setup' },
  knowledge: { section: 'WhatsApp Chatbot Assistant', title: 'Knowledge Base' },
  'chat-preview': {
    section: 'WhatsApp Chatbot Assistant',
    title: 'WhatsApp Chatbot Preview',
  },
  settings: { section: 'Workspace', title: 'Settings' },
}

const PAGE_CANVAS_PATTERN: Record<AppPage, string> = {
  dashboard: 'portal-canvas',
  updates: 'portal-canvas-studio',
  compose: 'portal-canvas-studio',
  results: 'portal-canvas-studio',
  history: 'portal-canvas-studio',
  assistant: 'portal-canvas-knowledge',
  knowledge: 'portal-canvas-knowledge',
  'chat-preview': 'portal-canvas',
  settings: 'portal-canvas',
}

export function AppShell({
  activePage,
  onNavigate,
  onOpenPublicView,
  hasActiveResult,
  historyCount,
  publishedUpdatesCount,
  publishedKnowledgeCount,
  assistantEnabled,
  organisationName,
  children,
}: AppShellProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMobileMenuOpen(false)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  const navGroups: NavGroup[] = [
    {
      items: [{ id: 'dashboard', label: 'Dashboard', icon: Home }],
    },
    {
      heading: 'Communication',
      items: [
        {
          id: 'updates',
          label: 'Community Updates',
          icon: Megaphone,
          count: publishedUpdatesCount > 0 ? publishedUpdatesCount : undefined,
        },
        { id: 'compose', label: 'New Announcement', icon: PenSquare },
        ...(hasActiveResult
          ? [
              {
                id: 'results' as AppPage,
                label: 'Review & Share',
                icon: Languages,
              },
            ]
          : []),
        {
          id: 'history',
          label: 'History',
          icon: Clock,
          count: historyCount > 0 ? historyCount : undefined,
        },
      ],
    },
    {
      heading: 'WhatsApp Chatbot',
      items: [
        { id: 'assistant', label: 'Setup & Channels', icon: Bot },
        {
          id: 'knowledge',
          label: 'Knowledge Base',
          icon: BookOpen,
          count:
            publishedKnowledgeCount > 0 ? publishedKnowledgeCount : undefined,
        },
        {
          id: 'chat-preview',
          label: 'WhatsApp Chatbot Preview',
          icon: MessageSquareText,
        },
      ],
    },
    {
      heading: 'Workspace',
      items: [{ id: 'settings', label: 'Settings', icon: Settings }],
    },
  ]

  const breadcrumb = PAGE_BREADCRUMBS[activePage]

  const handleNavClick = (page: AppPage) => {
    onNavigate(page)
    setMobileMenuOpen(false)
  }

  const sidebarContent = (
    <div className="flex h-full flex-col">
      {/* Workspace Brand Header — height-aligned with main topbar */}
      <div className="flex h-[52px] shrink-0 items-center justify-between border-b border-sidebar-border px-4">
        <button
          type="button"
          onClick={() => handleNavClick('dashboard')}
          className="min-w-0 text-left focus-visible:rounded-[6px]"
          aria-label="Go to BhashaBridge Dashboard"
        >
          <BrandLogo subtitle={organisationName?.trim() || 'Nonprofit Workspace'} />
        </button>
        <button
          type="button"
          onClick={() => setMobileMenuOpen(false)}
          className="lg:hidden rounded-[6px] p-1.5 text-muted-foreground hover:bg-black/5 hover:text-foreground"
          aria-label="Close navigation menu"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Google Workspace-inspired Quick Action */}
      <div className="px-3 pt-3 pb-1">
        <button
          type="button"
          onClick={() => handleNavClick('compose')}
          className={cn(
            'flex w-full items-center gap-2.5 rounded-[12px] border border-border bg-card px-3 py-2 text-[13px] font-medium text-foreground shadow-[0_1px_2px_rgba(20,30,24,0.06)] transition-colors duration-150 hover:bg-neutral-50 hover:border-sage-200',
            activePage === 'compose' && 'border-sage-200 bg-sage-100 text-primary',
          )}
        >
          <PenSquare className="h-3.5 w-3.5 text-primary shrink-0" />
          <span>New announcement</span>
        </button>
      </div>

      {/* Navigation Groups */}
      <nav
        aria-label="Main navigation"
        className="flex-1 overflow-y-auto space-y-4 px-2.5 py-3"
      >
        {navGroups.map((group, groupIndex) => (
          <div key={group.heading ?? `group-${groupIndex}`} className="space-y-0.5">
            {group.heading && (
              <div className="px-2 pb-1 text-[11px] font-medium tracking-[0.03em] text-subtle-foreground">
                {group.heading}
              </div>
            )}
            {group.items.map((item) => {
              const Icon = item.icon
              const isActive = activePage === item.id
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavClick(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={cn(
                    'flex w-full items-center justify-between rounded-full px-3 py-1.5 text-[13px] transition-colors duration-150',
                    isActive
                      ? 'bg-sage-100 font-semibold text-primary ring-1 ring-sage-200/90 shadow-[0_1px_2px_rgba(20,83,60,0.06)]'
                      : 'font-medium text-muted-foreground hover:bg-neutral-400/55 hover:text-foreground',
                  )}
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <Icon
                      className={cn(
                        'h-[15px] w-[15px] shrink-0',
                        isActive ? 'text-primary' : 'text-subtle-foreground',
                      )}
                    />
                    <span className="truncate">{item.label}</span>
                  </span>
                  {item.count !== undefined && (
                    <span
                      className={cn(
                        'ml-2 text-[11.5px] tabular-nums shrink-0',
                        isActive
                          ? 'font-semibold text-primary'
                          : 'text-subtle-foreground',
                      )}
                    >
                      {item.count}
                    </span>
                  )}
                </button>
              )
            })}
          </div>
        ))}
      </nav>

      {/* Quiet Workspace Footer */}
      <div className="border-t border-sidebar-border p-3 space-y-2">
        <button
          type="button"
          onClick={() => {
            setMobileMenuOpen(false)
            onOpenPublicView()
          }}
          className="flex w-full items-center justify-between rounded-full px-3 py-1.5 text-[12.5px] font-medium text-foreground transition-colors duration-150 hover:bg-neutral-400/55"
        >
          <span className="flex items-center gap-2 min-w-0">
            <span
              className={cn(
                'h-2 w-2 rounded-full shrink-0',
                assistantEnabled ? 'bg-success' : 'bg-subtle-foreground',
              )}
            />
            <span className="truncate">Public WhatsApp Chatbot</span>
          </span>
          <ExternalLink className="h-3.5 w-3.5 text-subtle-foreground shrink-0" />
        </button>

        <div className="flex items-center justify-between px-2.5 text-[11px] text-subtle-foreground">
          <span>Languages</span>
          <span>
            EN · <span className="script-hi">हिन्दी</span> ·{' '}
            <span className="script-bn">বাংলা</span>
          </span>
        </div>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-background text-foreground flex">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-[6px] focus:bg-primary focus:px-3.5 py-2 text-[13px] font-medium text-primary-foreground"
      >
        Skip to main content
      </a>

      {/* Desktop Left Rail */}
      <aside className="hidden lg:flex lg:w-[244px] lg:shrink-0 lg:flex-col border-r border-sidebar-border bg-sidebar sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer Overlay */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-40 lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Navigation menu"
        >
          <div
            className="fixed inset-0 bg-foreground/25"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="fixed inset-y-0 left-0 z-50 w-[264px] max-w-[85vw] border-r border-sidebar-border bg-sidebar shadow-lg">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Workspace Column */}
      <div
        className={cn(
          'relative flex min-w-0 flex-1 flex-col',
          PAGE_CANVAS_PATTERN[activePage],
        )}
      >
        {/* Sparse Living Doodle Accents (behind cards and content) */}
        <LivingDoodleLayer variant="portal" />

        {/* Unified 52px Top Utility Bar */}
        <header className="sticky top-0 z-30 flex h-[52px] items-center justify-between gap-3 border-b border-border bg-background/92 px-4 sm:px-6 lg:px-8 backdrop-blur-[4px]">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="inline-flex h-8 w-8 items-center justify-center rounded-[6px] border border-border bg-card text-foreground hover:bg-surface-subtle lg:hidden"
              aria-label="Open navigation menu"
            >
              <Menu className="h-4 w-4" />
            </button>

            <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 min-w-0 text-[13px]">
              {breadcrumb.section && (
                <>
                  <span className="hidden sm:inline text-subtle-foreground truncate">
                    {breadcrumb.section}
                  </span>
                  <ChevronRight className="hidden sm:inline h-3.5 w-3.5 text-subtle-foreground/70 shrink-0" />
                </>
              )}
              <span className="font-medium text-foreground truncate">
                {breadcrumb.title}
              </span>
            </nav>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span className="hidden md:inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-2.5 py-1 text-[11.5px] font-medium text-muted-foreground">
              <span
                className={cn(
                  'h-1.5 w-1.5 rounded-full',
                  assistantEnabled ? 'bg-success' : 'bg-subtle-foreground',
                )}
              />
              {assistantEnabled ? 'Assistant Active' : 'Assistant Paused'}
            </span>

            <Button
              variant="outline"
              size="sm"
              onClick={onOpenPublicView}
              className="hidden sm:inline-flex"
            >
              <span>Public /chat</span>
              <ExternalLink className="h-3.5 w-3.5 text-muted-foreground" />
            </Button>

            {activePage !== 'compose' && (
              <Button
                size="sm"
                onClick={() => handleNavClick('compose')}
                aria-label="Create New Announcement"
              >
                <PenSquare className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">New Announcement</span>
              </Button>
            )}
          </div>
        </header>

        <main
          id="main-content"
          className="relative z-10 flex-1 px-4 py-6 sm:px-6 lg:px-10 lg:py-8"
        >
          <div
            key={activePage}
            className="mx-auto w-full max-w-[1040px] bb-page-enter"
          >
            {children}
          </div>
        </main>
      </div>
    </div>
  )
}
