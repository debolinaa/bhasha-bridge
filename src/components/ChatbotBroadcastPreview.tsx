import { Calendar, Megaphone } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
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
      aria-label={`Chatbot broadcast preview in ${meta.name}`}
      className="rounded-lg border border-border bg-chat-canvas p-4 sm:p-5"
    >
      <div className="mx-auto max-w-xl space-y-1.5">
        <div className="flex flex-wrap items-center gap-1.5 px-1 text-[11px] font-bold text-primary">
          <Megaphone className="h-3.5 w-3.5 shrink-0" />
          <span>{orgLabel} — Official Announcement</span>
          <Badge variant="success" className="text-[10px] py-0 px-1.5">
            Chatbot Preview · {meta.name}
          </Badge>
        </div>

        <div className="rounded-lg border border-chat-broadcast-border border-l-4 border-l-primary bg-chat-broadcast p-4 shadow-xs space-y-2">
          {(category || effectiveDate) && (
            <div className="flex flex-wrap items-center gap-2">
              {category && (
                <Badge variant="default" className="text-[11px]">
                  {category}
                </Badge>
              )}
              {effectiveDate && (
                <span className="inline-flex items-center gap-1 text-[11px] font-medium text-muted-foreground">
                  <Calendar className="h-3 w-3 text-primary" />
                  {effectiveDate}
                </span>
              )}
            </div>
          )}

          {previewTitle && (
            <h4
              lang={language}
              className={cn(
                'text-[15px] font-bold text-foreground leading-snug',
                meta.scriptClass,
              )}
            >
              {previewTitle}
            </h4>
          )}

          <p
            lang={language}
            className={cn(
              'whitespace-pre-wrap break-words text-[14px] text-foreground leading-relaxed',
              meta.scriptClass,
            )}
          >
            {previewBody || (
              <span className="italic text-muted-foreground">
                (Message is empty)
              </span>
            )}
          </p>

          <div className="border-t border-border pt-2 text-[11px] font-medium text-muted-foreground">
            Published by {orgLabel}
          </div>
        </div>
      </div>
    </div>
  )
}
