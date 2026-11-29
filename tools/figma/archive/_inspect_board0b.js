const WS = require('C:/Users/程国栋/AppData/Local/figma-talk-mcp/node_modules/ws');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
(async () => {
  const ws = new WS('ws://127.0.0.1:3055');
  await new Promise((r) => ws.on('open', r));
  const waiters = new Map();
  ws.on('message', (raw) => { let d; try { d = JSON.parse(raw.toString()); } catch { return; } const m = d.message; if (m && m.id && waiters.has(m.id)) { waiters.get(m.id)(m); waiters.delete(m.id); } });
  ws.send(JSON.stringify({ type: 'join', channel: 'doubao-canvas' })); await sleep(300);
  let seq = 0;
  const call = (cmd, params, t = 20000) => new Promise((res) => { const id = 'm' + (++seq); waiters.set(id, res); ws.send(JSON.stringify({ type: 'message', message: { id, command: cmd, params } })); setTimeout(() => { if (waiters.has(id)) { waiters.delete(id); res({ error: 'TIMEOUT' }); } }, t); });
  const info = await call('get_node_info', { nodeId: '86:151' }, 40000);
  const kids = info.result.children || [];
  for (const k of kids) {
    const b = k.absoluteBoundingBox || {};
    if (b.x >= 470 && b.x <= 1080 && b.y >= 4380 && b.y <= 4460) console.log(k.type, k.id, JSON.stringify(k.name), b.x, b.y, k.width, k.height, 'fills', JSON.stringify(k.fills || []), 'strokes', JSON.stringify(k.strokes || []));
  }
  ws.close(); process.exit(0);
})();
