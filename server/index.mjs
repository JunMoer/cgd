// 留言板后端：零依赖 Node HTTP + SQLite
// 启动：node server/index.mjs   （默认端口 8787）
import http from 'node:http'
import fs from 'node:fs'
import path from 'node:path'
import { DatabaseSync } from 'node:sqlite'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(__dirname, '..')
const DATA_DIR = path.join(__dirname, 'data')
const DB_PATH = process.env.DB_PATH || path.join(DATA_DIR, 'guestbook.db')
const DIST_DIR = path.join(ROOT, 'app', 'dist')
const PORT = Number(process.env.PORT || 8787)
const HOST = process.env.HOST || '0.0.0.0'

fs.mkdirSync(DATA_DIR, { recursive: true })

const db = new DatabaseSync(DB_PATH)
db.exec(`
  PRAGMA journal_mode = WAL;
  CREATE TABLE IF NOT EXISTS messages (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    name       TEXT NOT NULL,
    contact    TEXT,
    content    TEXT NOT NULL,
    ip         TEXT,
    ua         TEXT,
    created_at TEXT NOT NULL
  );
  CREATE INDEX IF NOT EXISTS idx_messages_created ON messages(created_at DESC);
`)

const insertStmt = db.prepare(
  'INSERT INTO messages (name, contact, content, ip, ua, created_at) VALUES (?, ?, ?, ?, ?, ?)'
)
const listStmt = db.prepare(
  'SELECT id, name, contact, content, created_at FROM messages ORDER BY id DESC LIMIT ?'
)
const countStmt = db.prepare('SELECT COUNT(*) AS n FROM messages')

const ALLOWED_ORIGINS = new Set([
  'http://localhost:5173', 'http://127.0.0.1:5173',
  'http://localhost:4173', 'http://127.0.0.1:4173',
  `http://localhost:${PORT}`, `http://127.0.0.1:${PORT}`,
])

const lastPostByIp = new Map()
const RATE_MS = 15_000

function cors(req) {
  const origin = req.headers.origin || ''
  const allow = ALLOWED_ORIGINS.has(origin) ? origin : ''
  const h = {
    'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Max-Age': '600',
    Vary: 'Origin',
  }
  if (allow) h['Access-Control-Allow-Origin'] = allow
  return h
}

function json(req, res, status, payload) {
  const body = JSON.stringify(payload)
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(body),
    'Cache-Control': 'no-store',
    ...cors(req),
  })
  res.end(body)
}

function readBody(req, limit = 16 * 1024) {
  return new Promise((resolve, reject) => {
    let size = 0
    const chunks = []
    req.on('data', (c) => {
      size += c.length
      if (size > limit) {
        reject(Object.assign(new Error('payload too large'), { status: 413 }))
        req.destroy()
        return
      }
      chunks.push(c)
    })
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')))
    req.on('error', reject)
  })
}

const clip = (s, n) => String(s ?? '').replace(/\s+/g, ' ').trim().slice(0, n)

function clientIp(req) {
  return (req.headers['x-forwarded-for'] || '').split(',')[0].trim() || req.socket.remoteAddress || ''
}

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.mp4': 'video/mp4',
}

function serveStatic(req, res, pathname) {
  if (!fs.existsSync(DIST_DIR)) {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' })
    res.end('前端还没构建：先运行 npm --prefix app run build')
    return
  }
  const safePath = path.normalize(decodeURIComponent(pathname)).replace(/^(\.\.[/\\])+/, '')
  let file = path.join(DIST_DIR, safePath)
  if (!file.startsWith(DIST_DIR)) {
    res.writeHead(403).end('forbidden')
    return
  }
  if (!fs.existsSync(file) || fs.statSync(file).isDirectory()) {
    file = path.join(DIST_DIR, 'index.html')
  }
  const ext = path.extname(file).toLowerCase()
  const data = fs.readFileSync(file)
  res.writeHead(200, {
    'Content-Type': MIME[ext] || 'application/octet-stream',
    'Content-Length': data.length,
  })
  res.end(data)
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`)
  const pathname = url.pathname

  if (req.method === 'OPTIONS' && pathname.startsWith('/api/')) {
    res.writeHead(204, cors(req)).end()
    return
  }

  if (pathname === '/api/health') {
    json(req, res, 200, { ok: true, messages: countStmt.get().n, db: DB_PATH })
    return
  }

  if (pathname === '/api/messages' && req.method === 'GET') {
    const limit = Math.min(Math.max(Number(url.searchParams.get('limit')) || 20, 1), 100)
    json(req, res, 200, { ok: true, messages: listStmt.all(limit), total: countStmt.get().n })
    return
  }

  if (pathname === '/api/messages' && req.method === 'POST') {
    const ip = clientIp(req)
    const now = Date.now()
    const last = lastPostByIp.get(ip) || 0
    if (now - last < RATE_MS) {
      json(req, res, 429, { ok: false, error: '发得太快了，稍等十几秒再来。' })
      return
    }
    let payload
    try {
      payload = JSON.parse((await readBody(req)) || '{}')
    } catch (err) {
      json(req, res, err.status || 400, { ok: false, error: '请求体不是合法 JSON' })
      return
    }
    const content = clip(payload.content, 500)
    if (!content) {
      json(req, res, 400, { ok: false, error: '留言内容不能为空' })
      return
    }
    const name = clip(payload.name, 24) || '匿名'
    const contact = clip(payload.contact, 64) || null
    const createdAt = new Date().toISOString()
    const info = insertStmt.run(name, contact, content, ip, clip(req.headers['user-agent'], 200), createdAt)
    lastPostByIp.set(ip, now)
    const row = db.prepare('SELECT id, name, contact, content, created_at FROM messages WHERE id = ?').get(info.lastInsertRowid)
    json(req, res, 201, { ok: true, message: row, total: countStmt.get().n })
    return
  }

  if (pathname.startsWith('/api/')) {
    json(req, res, 404, { ok: false, error: 'not found' })
    return
  }

  serveStatic(req, res, pathname)
})

server.listen(PORT, HOST, () => {
  console.log(`[guestbook] http://localhost:${PORT}  db=${DB_PATH}`)
})

for (const sig of ['SIGINT', 'SIGTERM']) {
  process.on(sig, () => {
    try { db.close() } catch {}
    server.close(() => process.exit(0))
  })
}
