const WS = require('C:/Users/程国栋/AppData/Local/figma-talk-mcp/node_modules/ws');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
(async () => {
  const ws = new WS('ws://127.0.0.1:3055');
  await new Promise((r) => ws.on('open', r));
  const waiters = new Map();
  ws.on('message', (raw) => { let d; try { d = JSON.parse(raw.toString()); } catch { return; } const m = d.message; if (m && m.id && waiters.has(m.id)) { waiters.get(m.id)(m); waiters.delete(m.id); } });
  ws.send(JSON.stringify({ type: 'join', channel: 'doubao-canvas' })); await sleep(300);
  let seq = 0;
  const call = (cmd, params, t = 20000) => new Promise((res) => { const id = 'q' + (++seq); waiters.set(id, res); ws.send(JSON.stringify({ type: 'message', message: { id, command: cmd, params } })); setTimeout(() => { if (waiters.has(id)) { waiters.delete(id); res({ error: 'TIMEOUT' }); } }, t); });
  const info = await call('get_document_info', {});
  console.log(JSON.stringify(info).slice(0, 3000));
  const pages = (info.result && info.result.document && info.result.document.children) || [];
  for (const p of pages) {
    console.log('PAGE', p.id, p.name, (p.children || []).length);
    for (const c of (p.children || []).slice(0, 30)) console.log('  ', c.type, c.id, JSON.stringify(c.name), c.width, c.height);
  }
  ws.close(); process.exit(0);
})();
