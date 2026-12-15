import type { IncomingMessage, ServerResponse } from 'node:http'
import { handleChatRequest } from '../server/chatHandler'

interface VercelRequest extends IncomingMessage {
  body?: unknown
}

async function readJsonBody(req: VercelRequest): Promise<unknown> {
  if (req.body !== undefined) {
    if (typeof req.body === 'string') {
      return JSON.parse(req.body)
    }
    return req.body
  }

  const chunks: Buffer[] = []
  for await (const chunk of req) {
    chunks.push(typeof chunk === 'string' ? Buffer.from(chunk) : chunk)
  }
  const raw = Buffer.concat(chunks).toString('utf8')
  return raw ? JSON.parse(raw) : {}
}

export default async function handler(
  req: VercelRequest,
  res: ServerResponse,
): Promise<void> {
  res.setHeader('Content-Type', 'application/json; charset=utf-8')
  res.setHeader('Cache-Control', 'no-store')

  if (req.method !== 'POST') {
    res.statusCode = 405
    res.setHeader('Allow', 'POST')
    res.end(
      JSON.stringify({
        error: 'Method not allowed. Use POST /api/chat.',
      }),
    )
    return
  }

  let body: unknown
  try {
    body = await readJsonBody(req)
  } catch {
    res.statusCode = 400
    res.end(JSON.stringify({ error: 'Invalid JSON request body.' }))
    return
  }

  const result = await handleChatRequest(body, {
    apiKey: process.env.GEMINI_API_KEY,
    model: process.env.GEMINI_MODEL,
    useMock: process.env.BHASHABRIDGE_USE_MOCK,
    useEmbeddings: process.env.GEMINI_USE_EMBEDDINGS,
  })

  res.statusCode = result.status
  res.end(JSON.stringify(result.body))
}
