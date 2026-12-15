import { describe, expect, it } from 'vitest'
import {
  buildAssistantContents,
  buildAssistantSystemInstruction,
} from '../server/lib/assistantPrompt'
import {
  buildRetrievalQuery,
  chunkKnowledgeSources,
  cosineSimilarity,
  detectMessageLanguage,
  resolveOrdinalReference,
  retrieveRelevantContext,
  type EmbeddingProvider,
} from '../server/lib/ragRetriever'
import { handleChatRequest } from '../server/chatHandler'
import type { ChatProvider } from '../server/providers/chatProvider'
import {
  createHopeFoundationDemoAnnouncements,
  createHopeFoundationDemoEntries,
} from '../src/lib/demo/hopeFoundation'
import { getActiveCommunityUpdates } from '../src/lib/updates'

const allDemoEntries = createHopeFoundationDemoEntries()
const publishedEntries = allDemoEntries.filter((e) => e.status === 'published')
const allDemoAnnouncements = createHopeFoundationDemoAnnouncements()
const activeUpdates = getActiveCommunityUpdates(
  allDemoAnnouncements,
  Date.parse('2026-12-15T12:00:00Z'),
)

describe('RAG chunking and isolation', () => {
  it('chunks 5 Hope Foundation programmes + 86 FAQs + active updates into focused semantic chunks without drafts', () => {
    const chunks = chunkKnowledgeSources(publishedEntries, activeUpdates)
    // 5 programmes * ~3 structural chunks + 86 FAQs + 2 active updates > 95 chunks
    expect(chunks.length).toBeGreaterThan(95)

    // Ensure no draft entries are present
    expect(chunks.some((c) => c.title.toLowerCase().includes('draft'))).toBe(
      false,
    )

    // Ensure active updates have priority boost and newest is marked latest
    const annChunks = chunks.filter((c) => c.sourceType === 'announcement')
    expect(annChunks).toHaveLength(activeUpdates.length)
    expect(annChunks.some((c) => c.isLatestAnnouncement)).toBe(true)
  })
})

describe('RAG retrieval across phrasings, multi-source, multilingual, and conversation follow-ups', () => {
  it('retrieves education chunks for completely different colloquial phrasings', async () => {
    const phrasings = [
      'My kid struggles with schoolwork, can she get after-school help without paying?',
      'Is there free homework tuition for an 11 year old girl near Behala?',
      'What papers must a parent bring to enroll a child in classes?',
    ]

    for (const q of phrasings) {
      const rag = await retrieveRelevantContext({
        userMessage: q,
        selectedLanguage: 'en',
        history: [],
        publishedEntries,
        activeUpdates,
      })

      expect(rag.retrievedKnowledgeChunks.length).toBeLessThanOrEqual(12)
      expect(rag.retrievedKnowledgeChunks.length).toBeGreaterThan(0)
      expect(rag.retrievedKnowledgeChunks[0].sourceId).toBe(
        'hope-demo-education',
      )
    }
  })

  it('retrieves chunks from multiple knowledge sources when a question spans programmes', async () => {
    const rag = await retrieveRelevantContext({
      userMessage:
        'I need free reading glasses for my elderly mother and a tailoring class for myself.',
      selectedLanguage: 'en',
      history: [],
      publishedEntries,
      activeUpdates,
    })

    const sourceIds = new Set(
      rag.retrievedKnowledgeChunks.map((c) => c.sourceId),
    )
    expect(sourceIds.has('hope-demo-healthcare')).toBe(true)
    expect(sourceIds.has('hope-demo-womens-skills')).toBe(true)
  })

  it('resolves ordinal references ("the second one") from conversation history', async () => {
    const history = [
      { role: 'user' as const, content: 'What programmes do you offer?' },
      {
        role: 'assistant' as const,
        content: [
          'Hope Foundation currently offers:',
          '1. Free Education Support Programme',
          '2. Community Healthcare Programme',
          '3. Women’s Skill Development Programme',
          '4. Food and Emergency Assistance',
        ].join('\n'),
      },
    ]

    const resolved = resolveOrdinalReference(
      'Tell me more about the second one.',
      history,
    )
    expect(resolved).toContain('Community Healthcare Programme')

    const rag = await retrieveRelevantContext({
      userMessage: 'Tell me more about the second one.',
      selectedLanguage: 'en',
      history,
      publishedEntries,
      activeUpdates,
    })

    expect(rag.resolvedReference).toContain('Community Healthcare Programme')
    expect(rag.retrievedKnowledgeChunks[0].sourceId).toBe(
      'hope-demo-healthcare',
    )
  })

  it('maintains topic continuity on short pronoun follow-ups ("what about its eligibility?")', async () => {
    const history = [
      {
        role: 'user' as const,
        content: 'Tell me about the tailoring and jute craft courses.',
      },
      {
        role: 'assistant' as const,
        content:
          'Hope Foundation’s Women’s Skill Development Programme offers free tailoring (4 months), jute craft (3 months), and digital literacy (2 months).',
      },
    ]

    const { query } = buildRetrievalQuery('What about its eligibility?', history)
    expect(query).toContain('Women’s Skill Development Programme')

    const rag = await retrieveRelevantContext({
      userMessage: 'What about its eligibility?',
      selectedLanguage: 'en',
      history,
      publishedEntries,
      activeUpdates,
    })

    const topIds = rag.retrievedKnowledgeChunks.slice(0, 3).map((c) => c.sourceId)
    expect(topIds).toContain('hope-demo-womens-skills')
  })

  it('retrieves relevant English KB chunks for Hindi and Bengali queries and detects user language', async () => {
    expect(detectMessageLanguage('मेरी बेटी की पढ़ाई के लिए मदद मिल सकती है?')).toBe('hi')
    expect(detectMessageLanguage('বিনামূল্যে চোখ পরীক্ষা ও ডাক্তার কখন বসেন?')).toBe('bn')
    expect(detectMessageLanguage('Can you explain this in Bengali?')).toBe('bn')

    const hiRag = await retrieveRelevantContext({
      userMessage: 'मेरी बेटी की पढ़ाई और स्कूल के लिए क्या मदद मिलती है?',
      selectedLanguage: 'en',
      history: [],
      publishedEntries,
      activeUpdates,
    })
    expect(hiRag.detectedUserLanguage).toBe('hi')
    expect(hiRag.retrievedKnowledgeChunks[0].sourceId).toBe(
      'hope-demo-education',
    )

    const bnRag = await retrieveRelevantContext({
      userMessage: 'ডাক্তার দেখানো ও বিনামূল্যে চশমা পাওয়ার নিয়ম কী?',
      selectedLanguage: 'en',
      history: [],
      publishedEntries,
      activeUpdates,
    })
    expect(bnRag.detectedUserLanguage).toBe('bn')
    expect(bnRag.retrievedKnowledgeChunks[0].sourceId).toBe(
      'hope-demo-healthcare',
    )
  })

  it('supports optional dense embedding reranking via Reciprocal Rank Fusion and gracefully falls back on error', async () => {
    expect(cosineSimilarity([1, 0], [1, 0])).toBeCloseTo(1)
    expect(cosineSimilarity([1, 0], [0, 1])).toBeCloseTo(0)

    const stubEmbeddings: EmbeddingProvider = {
      async embedTexts(texts) {
        return texts.map((t) =>
          t.toLowerCase().includes('emergency') || t.toLowerCase().includes('ration')
            ? [1, 0]
            : [0, 1],
        )
      },
    }

    const hybridRag = await retrieveRelevantContext({
      userMessage: 'Our family ran out of groceries after heavy rain',
      selectedLanguage: 'en',
      history: [],
      publishedEntries,
      activeUpdates,
      embeddingProvider: stubEmbeddings,
    })
    expect(hybridRag.retrievalStrategy).toBe('hybrid-embeddings-bm25')
    expect(
      hybridRag.retrievedKnowledgeChunks.some(
        (c) => c.sourceId === 'hope-demo-emergency',
      ),
    ).toBe(true)

    const failingEmbeddings: EmbeddingProvider = {
      async embedTexts() {
        throw new Error('embedding quota exceeded')
      },
    }
    const fallbackRag = await retrieveRelevantContext({
      userMessage: 'free tailoring classes for women',
      selectedLanguage: 'en',
      history: [],
      publishedEntries,
      activeUpdates,
      embeddingProvider: failingEmbeddings,
    })
    expect(fallbackRag.retrievalStrategy).toBe('hybrid-multilingual-bm25')
    expect(fallbackRag.retrievedKnowledgeChunks[0].sourceId).toBe(
      'hope-demo-womens-skills',
    )
  })
})

describe('RAG pipeline integration in handleChatRequest & prompt safety rules', () => {
  it('passes only focused retrieved chunks (not all 86 raw FAQs) to the LLM provider and enforces grounding guardrails', async () => {
    let capturedContextChunks = 0
    let capturedSystemPrompt = ''
    let capturedContentsText = ''

    const inspectorProvider: ChatProvider = {
      name: 'inspector',
      async reply(ctx) {
        capturedContextChunks =
          (ctx.ragContext?.retrievedKnowledgeChunks.length ?? 0) +
          (ctx.ragContext?.retrievedAnnouncementChunks.length ?? 0)
        capturedSystemPrompt = buildAssistantSystemInstruction(ctx)
        capturedContentsText = buildAssistantContents(ctx)
          .map((c) => c.parts[0].text)
          .join('\n')
        return {
          reply:
            'The Free Education Support Programme is completely free — there is no monthly fee, and both girls and boys aged 8–14 can join.',
          responseLanguage: 'en',
          sourceIds: ['hope-demo-education'],
          suggestedFollowUps: ['What documents are required?', 'How do I register?'],
          answeredFromKnowledge: true,
          model: 'inspector-v1',
          providerName: 'inspector',
        }
      },
    }

    const res = await handleChatRequest(
      {
        message: 'I heard the education programme costs ₹500 a month — can I pay online?',
        language: 'en',
        history: [],
        assistant: {
          name: 'Hope Sahayak',
          organisationName: 'Hope Foundation',
          communicationInstructions: 'Warm and clear.',
          supportedLanguages: ['en', 'hi', 'bn'],
        },
        knowledgeEntries: allDemoEntries, // includes 1 draft entry that MUST be stripped!
        communityUpdates: allDemoAnnouncements, // includes draft/scheduled/withdrawn!
      },
      {
        providerOverride: inspectorProvider,
        nowMs: Date.parse('2026-12-15T12:00:00Z'),
      },
    )

    expect(res.status).toBe(200)
    // Focused RAG retrieval: ~10–14 chunks instead of 100+ raw chunks
    expect(capturedContextChunks).toBeGreaterThan(0)
    expect(capturedContextChunks).toBeLessThanOrEqual(18)
    // Prompt enforces conversational synthesis, misleading-assumption correction,
    // conflict detection, and no unsupported action claims
    expect(capturedSystemPrompt).toContain('Do NOT mechanically copy-paste raw FAQ wording')
    expect(capturedSystemPrompt).toContain('MISLEADING ASSUMPTIONS')
    expect(capturedSystemPrompt).toContain('NO UNSUPPORTED ACTION CLAIMS')
    expect(capturedSystemPrompt).toContain('CONFLICT DETECTION')
    // Draft KB & draft/scheduled/withdrawn announcements NEVER leak into retrieved contents
    expect(capturedContentsText).not.toContain('hope-demo-draft-youth')
    expect(capturedContentsText).not.toContain('Youth Computer Coding')

    if ('retrievalMeta' in res.body) {
      expect(res.body.retrievalMeta?.retrievedChunks).toBe(capturedContextChunks)
      expect(res.body.retrievalMeta?.totalIndexedChunks).toBeGreaterThan(95)
      expect(res.body.retrievalMeta?.strategy).toBe('hybrid-multilingual-bm25')
    }
  })
})
