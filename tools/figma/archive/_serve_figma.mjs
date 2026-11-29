import http from 'node:http';
import { readFile, writeFile, appendFile, mkdir } from 'node:fs/promises';
import { extname } from 'node:path';

const BASE = 'C:/Users/程国栋/Desktop/new-chat/';
const PORT = 3057;
await mkdir(BASE + 'figma-out', { recursive: true });

const server = http.createServer(async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') { res.writeHead(204); res.end(); return; }

  const u = new URL(req.url, 'http://x');
  if (u.pathname === '/health') { res.writeHead(200); res.end('ok'); return; }
  if (u.pathname === '/log') {
    const msg = u.searchParams.get('msg') || '';
    await appendFile(BASE + 'figma-out/plugin.log', new Date().toISOString() + ' ' + msg + '\n');
    res.writeHead(200); res.end('ok'); return;
  }
  if (u.pathname === '/spec.json') {
    const buf = await readFile(BASE + 'figma/spec.json');
    res.writeHead(200, { 'Content-Type': 'application/json', 'Content-Length': buf.length });
    res.end(buf); return;
  }
  const im = u.pathname.match(/^\/img\/([^/]+)$/);
  if (im) {
    try {
      const buf = await readFile(BASE + 'img/' + decodeURIComponent(im[1]));
      const type = extname(im[1]).toLowerCase() === '.png' ? 'image/png' : 'image/jpeg';
      res.writeHead(200, { 'Content-Type': type, 'Content-Length': buf.length });
      res.end(buf); return;
    } catch { res.writeHead(404); res.end('no image'); return; }
  }
  if (req.method === 'POST' && u.pathname === '/upload') {
    const name = (u.searchParams.get('name') || 'shot') + '.png';
    const chunks = [];
    for await (const c of req) chunks.push(c);
    await writeFile(BASE + 'figma-out/' + name, Buffer.concat(chunks));
    res.writeHead(200, { 'Content-Type': 'text/plain' }); res.end('saved ' + name); return;
  }
  res.writeHead(404); res.end('not found');
});
server.listen(PORT, '127.0.0.1', () => console.log('figma server on 3057'));
