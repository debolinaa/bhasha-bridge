import type { IncomingMessage, ServerResponse } from 'node:http'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv, type Plugin } from 'vite'
import { handleChatRequest } from './server/chatHandler.ts'
import { handleTranslateRequest } from './server/translateHandler.ts'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

function mountJsonPostRoute(
  req: IncomingMessage,
  res: ServerResponse,
  next: () => void,
  routePath: string,
  handler: (body: unknown) => Promise<{ status: number; body: unknown }>,
) {
  if (!req.url || (req.url !== '/' && !req.url.startsWith('/?'))) {
    next()
    return
  }

  res.setHeader('Content-Type', 'application/json; charset=utf-8')
  res.setHeader('Cache-Control', 'no-store')

  if (req.method !== 'POST') {
    res.statusCode = 405
    res.setHeader('Allow', 'POST')
    res.end(
      JSON.stringify({
        error: `Method not allowed. Use POST ${routePath}.`,
      }),
    )
    return
  }

  const chunks: Buffer[] = []
  req.on('data', (chunk: Buffer) => chunks.push(chunk))
  req.on('end', async () => {
    let parsedBody: unknown
    try {
      const raw = Buffer.concat(chunks).toString('utf8')
      parsedBody = raw ? JSON.parse(raw) : {}
    } catch {
      res.statusCode = 400
      res.end(JSON.stringify({ error: 'Invalid JSON request body.' }))
      return
    }

    try {
      const result = await handler(parsedBody)
      res.statusCode = result.status
      res.end(JSON.stringify(result.body))
    } catch {
      res.statusCode = 500
      res.end(
        JSON.stringify({
          error: 'Unexpected server error while processing request.',
        }),
      )
    }
  })
}

/**
 * Local development middleware serving POST /api/translate and POST /api/chat
 * using server-side environment variables (never exposed to the frontend bundle).
 * In production on Vercel, api/translate.ts and api/chat.ts serve these routes.
 */
function localApiPlugin(env: Record<string, string>): Plugin {
  return {
    name: 'bhashabridge-local-api',
    configureServer(server) {
      const sharedEnv = () => ({
        apiKey: env.GEMINI_API_KEY || process.env.GEMINI_API_KEY,
        model: env.GEMINI_MODEL || process.env.GEMINI_MODEL,
        useMock:
          env.BHASHABRIDGE_USE_MOCK || process.env.BHASHABRIDGE_USE_MOCK,
        useEmbeddings:
          env.GEMINI_USE_EMBEDDINGS || process.env.GEMINI_USE_EMBEDDINGS,
      })

      server.middlewares.use('/api/translate', (req, res, next) => {
        mountJsonPostRoute(req, res, next, '/api/translate', (body) =>
          handleTranslateRequest(body, sharedEnv()),
        )
      })

      server.middlewares.use('/api/chat', (req, res, next) => {
        mountJsonPostRoute(req, res, next, '/api/chat', (body) =>
          handleChatRequest(body, sharedEnv()),
        )
      })
    },
  }
}

export default defineConfig(({ mode }) => {
  const serverEnv = loadEnv(mode, process.cwd(), '')

  return {
    plugins: [react(), tailwindcss(), localApiPlugin(serverEnv)],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, './src'),
        '@shared': path.resolve(__dirname, './shared'),
      },
    },
  }
})
