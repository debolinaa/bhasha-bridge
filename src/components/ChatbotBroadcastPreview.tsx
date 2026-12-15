import { Calendar, Megaphone } from 'lucide-react'
import { LANGUAGE_MAP } from '@/lib/constants'
import { cn } from '@/lib/utils'
import type { AnnouncementCategory, LanguageCode } from '@/types/announcement'

interface ChatbotBroadcastPreviewProps {
  text: string
  language: LanguageCode
  category?: AnnouncementCategory
  effectiveDate?: string
  organisationName?: string
}

/**
 * Shows how a reviewed announcement will appear as an official
 * human-authored organisation broadcast inside the public chatbot.
 */
export function ChatbotBroadcastPreview({
  text,
  language,
  category,
  effectiveDate,
  organisationName,
}: ChatbotBroadcastPreviewProps) {
  const meta = LANGUAGE_MAP[language]
  const trimmed = text.trim()
  const orgLabel = organisationName?.trim() || 'Hope Foundation'

  const paragraphs = trimmed ? trimmed.split(/\n\n+/) : []
  const previewTitle = paragraphs.length >= 2 ? paragraphs[0] : ''
  const previewBody =
    paragraphs.length >= 2 ? paragraphs.slice(1).join('\n\n') : trimmed

  return (
    <div
      aria-label={`WhatsApp Chatbot broadcast preview in ${meta.name}`}
      className="rounded-[12px] border border-border chat-wallpaper p-4 sm:p-5"
    >
      <div className="mx-auto max-w-xl">
        <div className="overflow-hidden rounded-[14px] border border-chat-broadcast-border bg-chat-broadcast shadow-[0_1px_3px_rgba(20,30,24,0.07)]">
          {/* Official Broadcast Header Strip */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-sage-border/75 bg-primary-soft px-4 py-2">
            <div className="flex items-center gap-1.5 text-[11.5px] font-semibold text-primary">
              <Megaphone className="h-3.5 w-3.5 shrink-0" />
              <span>{orgLabel} · Official Announcement</span>
            </div>
            <span className="text-[11px] font-medium text-sage">
              Preview · {meta.name}
            </span>
          </div>

          {/* Broadcast Body */}
          <div className="p-4 space-y-2.5">
            {(category || effectiveDate) && (
              <div className="flex flex-wrap items-center gap-2 text-[11.5px] text-muted-foreground">
                {category && (
                  <span className="font-medium text-foreground">
                    {category}
                  </span>
                )}
                {category && effectiveDate && (
                  <span className="text-subtle-foreground">·</span>
                )}
                {effectiveDate && (
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="h-3 w-3 text-sage" />
                    {effectiveDate}
                  </span>
                )}
              </div>
            )}

            {previewTitle && (
              <h4
                lang={language}
                className={cn(
                  'text-[15px] font-semibold tracking-[-0.015em] text-foreground leading-snug',
                  meta.scriptClass,
                )}
              >
                {previewTitle}
              </h4>
            )}

            <p
              lang={language}
              className={cn(
                'whitespace-pre-wrap break-words text-[13.5px] text-foreground/90 leading-relaxed',
                meta.scriptClass,
              )}
            >
              {previewBody || (
                <span className="italic text-subtle-foreground">
                  (Message is empty)
                </span>
              )}
            </p>

            <div className="border-t border-border pt-2.5 text-[11.5px] text-subtle-foreground">
              Published by {orgLabel}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
