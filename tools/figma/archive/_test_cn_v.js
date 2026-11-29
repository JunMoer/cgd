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
  const call = (cmd, params, t = 20000) => new Promise((res) => { const id = 'v' + (++seq); waiters.set(id, res); ws.send(JSON.stringify({ type: 'message', message: { id, command: cmd, params } })); setTimeout(() => { if (waiters.has(id)) { waiters.delete(id); res({ error: 'TIMEOUT' }); } }, t); });
  const fr = await call('create_frame', { x: 21000, y: 21000, width: 700, height: 240, name: 'tmp-cn-v', fillColor: { r: 1, g: 1, b: 1, a: 1 } });
  const fid = fr.result.id;
  await call('create_text', { x: 24, y: 24, text: '16/400 独立游戏开发者。专精于 Web / 微信小游戏。', fontSize: 16, fontWeight: 400, fontColor: { r: 0, g: 0, b: 0, a: 1 }, parentId: fid });
  await call('create_text', { x: 24, y: 60, text: '22/900 幻境余烬（EMBER REALM）', fontSize: 22, fontWeight: 900, fontColor: { r: 0, g: 0, b: 0, a: 1 }, parentId: fid });
  await call('create_text', { x: 24, y: 106, text: '12/700 → 累计播放 1,200,000+ 次 · 日活突破 80,000', fontSize: 12, fontWeight: 700, fontColor: { r: 0, g: 0, b: 0, a: 1 }, parentId: fid });
  await sleep(2500);
  const ex = await call('export_node_as_image', { nodeId: fid, scale: 2 }, 30000);
  if (ex.result && ex.result.imageData) { fs.writeFileSync('C:/Users/程国栋/Desktop/new-chat/figma/cn-v.png', Buffer.from(ex.result.imageData, 'base64')); console.log('saved'); }
  else console.log('fail', JSON.stringify(ex).slice(0, 300));
  await call('delete_node', { nodeId: fid });
  ws.close(); process.exit(0);
})();
