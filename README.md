# BhashaBridge

**Help organisations communicate with their communities, and help communities access information in the languages they understand.**

BhashaBridge is a multilingual AI communication platform for nonprofit organisations, community workers, and volunteers. It combines two core capabilities in **English**, **Hindi (हिन्दी)**, and **Bengali (বাংলা)**:

1. **Communication Studio & Community Updates:** Write a community announcement once, simplify and translate it via Google Gemini with deterministic factual-preservation checks, review and edit every language card, and click **Share to Chatbot** to broadcast it as an official organisation message inside the public chatbot.
2. **Community AI Assistant (Gemini RAG):** Configure an organisation-specific multilingual community assistant powered by Retrieval-Augmented Generation (`server/lib/ragRetriever.ts` + Google Gemini), grounded strictly in approved, published programme knowledge and live announcements — previewable inside the dashboard and accessible via a clean public website chat view (`/chat`).

---

## Platform Capabilities

### Communication Studio
- **Announcement Composer:** Create notices with title, 6 categories (`Education`, `Healthcare`, `Community Events`, `Public Announcements`, `Important Reminders`, `Other`), source language, and multi-select target languages.
- **Gemini Translation & Simplification (`POST /api/translate`):** Translates and simplifies formal text into natural everyday English, Hindi, and Bengali while preserving dates, times, venues, names, fees, phone numbers, and conditions.
- **Live Factual-Preservation Checks (`shared/factualChecks.ts`):** Automatically verifies numbers, fees, times, phone numbers, links, and organisation protected terms across English (`0–9`), Devanagari (`०–९`), and Bengali (`০–৯`) numerals.
- **Editable Language Cards & Share to Chatbot:** Review and edit each translation, preview how it will appear as an official organisation broadcast (`Chatbot Preview`), optionally listen via browser text-to-speech, copy with one click, or click **Share to Chatbot** to publish it directly into the public chatbot conversation feed (with duplicate-publish prevention).
- **Announcement History:** Searchable, category-filterable history persisted in `localStorage` with inline preview and reopen-to-share.

### Community AI Assistant
- **Assistant Setup (`Assistant & Setup`):** Nontechnical configuration for assistant name, organisation identity, welcome message, supported languages (`English`, `Hindi`, `Bengali`), communication tone, and active/paused toggle.
- **Approved Knowledge Base (`Knowledge Base`):** Structured text entries (title, programme category, description, important dates, eligibility, location & operating hours, contact details, instructions, and FAQs) with explicit **Published** vs **Draft** status. Draft entries are excluded on both client and server and are never sent to the chatbot.
- **Gemini-Powered RAG Chat (`POST /api/chat`):** Separates retrieval (`server/lib/ragRetriever.ts`) from generation (`server/providers/chatProvider.ts`). Chunks approved knowledge entries and active announcements, resolves multi-turn pronoun and ordinal references (`"the second one"`, `"its eligibility"`), retrieves top-K multilingual chunks across English, Hindi, and Bengali via multi-field BM25F + cross-lingual concept expansion (with optional dense Gemini embedding reranking via `GEMINI_USE_EMBEDDINGS=true`), and synthesizes natural conversational answers with strict grounding, conflict detection, misleading-assumption correction, and source attribution.
- **Website Chatbot Preview & Standalone Public View (`/chat`):** Preview conversations inside the NGO dashboard or open the clean standalone mobile-first public beneficiary view.
- **One-Click Hope Foundation Demo:** Load the sample *Hope Foundation — Free Education Support* configuration and knowledge entries directly from the Dashboard, Assistant Setup, or Knowledge Base to test live grounded conversations.

### Channel Scope Boundary (WhatsApp)
- **Available now:** Interactive **Website Chatbot** (`POST /api/chat`) with live official organisation announcement broadcasts (`Share to Chatbot`).
- **Planned future release:** Connecting an NGO's WhatsApp Business number to reuse the same assistant configuration, RAG retrieval pipeline, and `/api/chat` engine. Automated WhatsApp Business API delivery is **not** implemented in this MVP.

---

## Architecture & Tech Stack

- **Frontend:** React 19, Vite, TypeScript, Tailwind CSS v4, shadcn/ui primitives, Lucide React icons
- **Serverless API:** Node.js Vercel functions (`api/translate.ts`, `api/chat.ts`) + local Vite dev middleware (`vite.config.ts`) sharing `server/` modules
- **AI Engine:** Google Gemini (`@google/genai`, default `gemini-3.1-flash-lite`) with structured JSON output and resilient balanced-bracket JSON parsing (`server/lib/parseLlmJson.ts`)
- **Storage Ports (MVP):** Clean repository abstractions (`src/lib/storage/repository.ts`, `src/lib/storage/assistantRepository.ts`) backed by browser `localStorage`

> **Storage & Multi-Organisation Limitation (MVP):** Announcements, settings, assistant configuration, and knowledge base entries are stored locally in browser `localStorage`. This is a single-browser prototype — configurations saved on one device are not automatically shared with other devices or users, and multi-tenant organisation accounts with server-side database storage are planned for a future production release.

---

## Local Development Setup

### Prerequisites
- Node.js `>= 20` (verified on Node `v26.15.0` and npm `11.21.3`)
- A Google Gemini API key from [Google AI Studio](https://aistudio.google.com/apikey)

### 1. Install dependencies
```bash
npm install
```

### 2. Configure environment variables
Copy `.env.example` to `.env.local` and set your Gemini API key:

```bash
cp .env.example .env.local
```

```env
GEMINI_API_KEY=your_actual_gemini_api_key
# Optional: override the default model (defaults to gemini-3.1-flash-lite)
# GEMINI_MODEL=gemini-3.1-flash-lite
```

> **Security:** Never prefix `GEMINI_API_KEY` with `VITE_` and never commit `.env` or `.env.local`. The key is loaded strictly on the server in `vite.config.ts` (local dev) and `api/*.ts` (Vercel production).

### 3. Run locally
```bash
npm run dev
```
- NGO Dashboard: `http://localhost:5173/`
- Standalone Public Chatbot View: `http://localhost:5173/chat`

---

## Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start Vite dev server with local `/api/translate` and `/api/chat` middleware |
| `npm test` | Run Vitest unit tests (factual checks, JSON parser, translate handler, chat grounding/draft isolation, WhatsApp URL encoding) |
| `npm run lint` | Run `oxlint` across all TypeScript/TSX files |
| `npm run build` | Run TypeScript type-checking (`tsc -b`) and production build (`vite build`) |
| `npm run preview` | Preview the built frontend locally |

---

## Deploying to Vercel

1. Push this repository to GitHub (`.gitignore` excludes `.env` and `.env.local` while keeping `.env.example`).
2. Import the repository at [vercel.com/new](https://vercel.com/new). `vercel.json` routes `/api/*` to serverless functions (`api/translate.ts`, `api/chat.ts`) and serves the React SPA for `/` and `/chat`.
3. Add `GEMINI_API_KEY` (and optionally `GEMINI_MODEL=gemini-3.1-flash-lite`) in **Project Settings → Environment Variables**.
4. Deploy.

---

## Project Structure

```text
├── api/
│   ├── translate.ts                      # Vercel serverless endpoint (POST /api/translate)
│   └── chat.ts                           # Vercel serverless endpoint (POST /api/chat)
├── server/
│   ├── translateHandler.ts               # Announcement translation orchestration
│   ├── chatHandler.ts                    # Grounded assistant chat & draft isolation
│   ├── lib/
│   │   ├── ragRetriever.ts               # Multilingual RAG chunker, query resolver & hybrid retriever
│   │   ├── assistantPrompt.ts            # Grounded conversational RAG prompt builder
│   │   └── parseLlmJson.ts               # Balanced-bracket tolerant LLM JSON parser
│   └── providers/
│       ├── types.ts                      # TranslationProvider interface
│       ├── geminiProvider.ts             # Gemini translation provider
│       ├── mockProvider.ts               # Deterministic translation mock provider
│       └── chatProvider.ts               # GeminiChatProvider & MockChatProvider
├── shared/
│   ├── types.ts                          # Shared translation & factual-check types
│   ├── assistantTypes.ts                 # Shared assistant, knowledge & chat types
│   └── factualChecks.ts                  # Deterministic EN/HI/BN factual validator
├── src/
│   ├── components/                       # AppShell, TranslationCard, AssistantChat, KnowledgeEntryCard, ui/
│   ├── lib/
│   │   ├── api.ts                        # Client helpers for /api/translate and /api/chat
│   │   ├── constants.ts                  # Languages, categories, sample notices
│   │   ├── share.ts                      # WhatsApp wa.me builder & clipboard helper
│   │   └── storage/                      # Repository ports & localStorage adapters
│   └── pages/                            # Dashboard, Compose, Results, History, Assistant, KnowledgeBase, ChatPreview, Settings
├── tests/                                # Vitest unit test suites
├── .env.example                          # Safe environment variable template
├── THIRD_PARTY_NOTICES.md                # Open-source attributions
└── vercel.json                           # Vercel SPA + serverless API routing
```

---

## Attribution

See [THIRD_PARTY_NOTICES.md](./THIRD_PARTY_NOTICES.md) for open-source attributions.
