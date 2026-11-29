import { createServer } from 'node:http'
import { mkdirSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { DatabaseSync } from 'node:sqlite'

const here = dirname(fileURLToPath(import.meta.url))
const dataDir = resolve(here, 'data')
mkdirSync(dataDir, { recursive: true })

const db = new DatabaseSync(resolve(dataDir, 'messages.sqlite'))
db.exec(`
  CREATE TABLE IF NOT EXISTS messages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL DEFAULT '访客',
    content TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now', 'localtime'))
  )
`)

const insertMessage = db.prepare('INSERT INTO messages (name, content) VALUES (?, ?)')
const listMessages = db.prepare('SELECT id, name, content, created_at AS createdAt FROM messages ORDER BY id DESC LIMIT 20')

function send(res, status, payload) {
  const body = JSON.stringify(payload)
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(body),
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
  })
  res.end(body)
}

async function readBody(req) {
  let raw = ''
  for await (const chunk of req) {
    raw += chunk
    if (Buffer.byteLength(raw) > 8192) throw new Error('BODY_TOO_LARGE')
  }
  return JSON.parse(raw || '{}')
}

const server = createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost')

  if (req.method === 'GET' && url.pathname === '/api/health') {
    return send(res, 200, { ok: true, storage: 'sqlite' })
  }

  if (req.method === 'GET' && url.pathname === '/api/messages') {
    return send(res, 200, { ok: true, messages: listMessages.all() })
  }

  if (req.method === 'POST' && url.pathname === '/api/messages') {
    try {
      const body = await readBody(req)
      const name = String(body.name || '访客').trim().slice(0, 24) || '访客'
      const content = String(body.content || '').trim()

      if (body.website) return send(res, 400, { ok: false, message: '提交未通过验证。' })
      if (!content) return send(res, 400, { ok: false, message: '请先写下留言内容。' })
      if (content.length > 500) return send(res, 400, { ok: false, message: '留言请控制在 500 字以内。' })

      const result = insertMessage.run(name, content)
      const message = db.prepare('SELECT id, name, content, created_at AS createdAt FROM messages WHERE id = ?').get(Number(result.lastInsertRowid))
      return send(res, 201, { ok: true, message })
    } catch (error) {
      const status = error.message === 'BODY_TOO_LARGE' ? 413 : 400
      return send(res, status, { ok: false, message: status === 413 ? '提交内容过长。' : '提交格式有误，请检查后重试。' })
    }
  }

  send(res, 404, { ok: false, message: 'Not found' })
})

const port = Number(process.env.API_PORT || 3001)
server.listen(port, '0.0.0.0', () => {
  console.log(`[JunMoer API] http://localhost:${port}`)
  console.log('[JunMoer API] SQLite message storage ready')
})
