const fs = require('fs');
const WS = require('C:/Users/程国栋/AppData/Local/figma-talk-mcp/node_modules/ws');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
(async () => {
  const ws = new WS('ws://127.0.0.1:3055');
  await new Promise((r) => ws.on('open', r));
  const waiters = new Map();
  ws.on('message', (raw) => { let d; try { d = JSON.parse(raw.toString()); } catch { return; } const m = d.message; if (m && m.id && waiters.has(m.id)) { waiters.get(m.id)(m); waiters.delete(m.id); } });
  ws.send(JSON.stringify({ type: 'join', channel: 'doubao-canvas' })); await sleep(300);
  let seq = 0;
  const call = (cmd, params, t = 60000) => new Promise((res) => { const id = 'G' + (++seq); waiters.set(id, res); ws.send(JSON.stringify({ type: 'message', message: { id, command: cmd, params } })); setTimeout(() => { if (waiters.has(id)) { waiters.delete(id); res({ error: 'TIMEOUT' }); } }, t); });
  const ex = await call('export_node_as_image', { nodeId: '86:1633', scale: 0.35 }, 90000);
  if (ex.result && ex.result.imageData) { fs.writeFileSync('C:/Users/程国栋/Desktop/new-chat/figma/long-page-v4.png', Buffer.from(ex.result.imageData, 'base64')); console.log('exported'); }
  else console.log('fail', JSON.stringify(ex).slice(0, 200));
  console.log(JSON.stringify(await call('set_focus', { nodeId: '90:2585' }, 20000)));
  ws.close(); process.exit(0);
})();
