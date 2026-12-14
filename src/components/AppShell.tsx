import { useEffect, useState } from 'react'
import {
  BookOpen,
  Bot,
  Clock,
  FilePlus2,
  Home,
  Languages,
  Megaphone,
  Menu,
  MessageSquareText,
  Settings,
  X,
} from 'lucide-react'
import { BrandLogo } from '@/components/BrandLogo'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import type { AppPage } from '@/types/announcement'

interface AppShellProps {
  activePage: AppPage
  onNavigate: (page: AppPage) => void
  hasActiveResult: boolean
  historyCount: number
  publishedUpdatesCount: number
  publishedKnowledgeCount: number
  organisationName?: string
  children: React.ReactNode
}

interface NavItem {
  id: AppPage
  label: string
  icon: typeof Home
  badge?: number
}

interface NavGroup {
  heading?: string
  items: NavItem[]
}

export function AppShell({
  activePage,
  onNavigate,
  hasActiveResult,
  historyCount,
  publishedUpdatesCount,
  publishedKnowledgeCount,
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
      heading: 'Communication Studio',
      items: [
        {
          id: 'updates',
          label: 'Community Updates',
          icon: Megaphone,
          badge: publishedUpdatesCount > 0 ? publishedUpdatesCount : undefined,
        },
        { id: 'compose', label: 'Create Announcement', icon: FilePlus2 },
        ...(hasActiveResult
          ? [
              {
                id: 'results' as AppPage,
                label: 'Translation Results',
                icon: Languages,
              },
            ]
          : []),
        {
          id: 'history',
          label: 'Announcement History',
          icon: Clock,
          badge: historyCount > 0 ? historyCount : undefined,
        },
      ],
    },
    {
      heading: 'Community Assistant',
      items: [
        { id: 'assistant', label: 'Assistant & Setup', icon: Bot },
        {
          id: 'knowledge',
          label: 'Knowledge Base',
          icon: BookOpen,
          badge:
            publishedKnowledgeCount > 0 ? publishedKnowledgeCount : undefined,
        },
        {
          id: 'chat-preview',
          label: 'Chatbot Preview',
          icon: MessageSquareText,
        },
      ],
    },
    {
      heading: 'Administration',
      items: [{ id: 'settings', label: 'Organisation Settings', icon: Settings }],
    },
  ]

  const handleNavClick = (page: AppPage) => {
    onNavigate(page)
    setMobileMenuOpen(false)
  }

  const sidebarContent = (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between px-5 py-5 border-b border-sidebar-border">
        <button
          type="button"
          onClick={() => handleNavClick('dashboard')}
          className="text-left focus-visible:rounded-md"
          aria-label="Go to BhashaBridge Dashboard"
        >
          <BrandLogo />
        </button>
        <button
          type="button"
          onClick={() => setMobileMenuOpen(false)}
          className="lg:hidden rounded-md p-2 text-muted-foreground hover:bg-black/5 hover:text-foreground"
          aria-label="Close navigation menu"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {organisationName?.trim() && (
        <div className="mx-4 mt-4 rounded-md border border-sidebar-border bg-card px-3 py-2 shadow-[0_1px_2px_rgba(28,36,32,0.04)]">
          <div className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
            Organisation
          </div>
          <div className="truncate text-sm font-semibold text-foreground mt-0.5">
            {organisationName}
          </div>
        </div>
      )}

      <nav
        aria-label="Main navigation"
        className="flex-1 overflow-y-auto space-y-5 px-3 py-4"
      >
        {navGroups.map((group, groupIndex) => (
          <div key={group.heading ?? `group-${groupIndex}`} className="space-y-1">
            {group.heading && (
              <div className="px-3 pb-1 text-[11px] font-bold uppercase tracking-wider text-muted-foreground/90">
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
                    'flex w-full items-center justify-between rounded-md px-3 py-2.5 text-sm font-medium transition-colors',
                    isActive
                      ? 'bg-primary text-primary-foreground shadow-2xs'
                      : 'text-foreground/85 hover:bg-[#e7e2d6] hover:text-foreground',
                  )}
                >
                  <span className="flex items-center gap-3 min-w-0">
                    <Icon
                      className={cn(
                        'h-[18px] w-[18px] shrink-0',
                        isActive ? 'text-primary-foreground' : 'text-primary',
                      )}
                    />
                    <span className="truncate">{item.label}</span>
                  </span>
                  {item.badge !== undefined && (
                    <span
                      className={cn(
                        'inline-flex min-w-[22px] items-center justify-center rounded-md px-1.5 py-0.5 text-xs font-semibold shrink-0',
                        isActive
                          ? 'bg-white/20 text-white'
                          : 'bg-card text-muted-foreground border border-border',
                      )}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              )
            })}
          </div>
        ))}
      </nav>

      <div className="border-t border-sidebar-border px-4 py-4">
        <div className="rounded-md bg-card border border-sidebar-border p-3 shadow-[0_1px_2px_rgba(28,36,32,0.04)]">
          <p className="text-xs font-semibold text-foreground">
            Supported Languages
          </p>
          <p className="mt-1 text-xs text-muted-foreground leading-relaxed">
            English · <span className="script-hi">हिन्दी</span> ·{' '}
            <span className="script-bn">বাংলা</span>
          </p>
          <p className="mt-2 text-[11.5px] text-muted-foreground leading-snug">
            Announcements &amp; grounded community AI assistant.
          </p>
        </div>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-background text-foreground flex">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-primary-foreground"
      >
        Skip to main content
      </a>

      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-[264px] lg:shrink-0 lg:flex-col border-r border-sidebar-border bg-sidebar sticky top-0 h-screen">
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
            className="fixed inset-0 bg-foreground/35 backdrop-blur-[1px]"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="fixed inset-y-0 left-0 z-50 w-[276px] max-w-[85vw] border-r border-sidebar-border bg-sidebar shadow-xl">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Mobile Top Header */}
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-border bg-card px-4 py-3 shadow-[0_1px_2px_rgba(28,36,32,0.05)] lg:hidden">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-border bg-background text-foreground hover:bg-muted"
              aria-label="Open navigation menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <BrandLogo />
          </div>
          {activePage !== 'compose' && (
            <Button
              size="sm"
              onClick={() => handleNavClick('compose')}
              aria-label="Create New Announcement"
            >
              <FilePlus2 className="h-4 w-4" />
              <span className="hidden sm:inline">New</span>
            </Button>
          )}
        </header>

        <main
          id="main-content"
          className="flex-1 px-4 py-6 sm:px-6 lg:px-10 lg:py-8"
        >
          <div className="mx-auto w-full max-w-5xl">{children}</div>
        </main>
      </div>
    </div>
  )
}
