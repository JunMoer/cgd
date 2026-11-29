const fs = require('fs');
const WS = require('C:/Users/程国栋/AppData/Local/figma-talk-mcp/node_modules/ws');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
(async () => {
  const ws = new WS('ws://127.0.0.1:3055');
  await new Promise((r) => ws.on('open', r));
  const waiters = new Map();
  ws.on('message', (raw) => {
    let d; try { d = JSON.parse(raw.toString()); } catch { return; }
    const m = d.message;
    if (m && m.id && waiters.has(m.id)) { waiters.get(m.id)(m); waiters.delete(m.id); }
  });
  ws.send(JSON.stringify({ type: 'join', channel: 'doubao-canvas' }));
  await sleep(300);
  let seq = 0;
  const call = (cmd, params, t = 12000) => new Promise((res) => {
    const id = 't' + (++seq);
    waiters.set(id, res);
    ws.send(JSON.stringify({ type: 'message', message: { id, command: cmd, params } }));
    setTimeout(() => { if (waiters.has(id)) { waiters.delete(id); res({ error: 'TIMEOUT' }); } }, t);
  });
  const frame = await call('create_frame', { x: 20000, y: 20000, width: 420, height: 170, name: 'tmp-cn-test', fillColor: { r: 1, g: 1, b: 1, a: 1 } });
  console.log('frame', JSON.stringify(frame).slice(0, 120));
  if (frame.error) { ws.close(); return; }
  const fid = frame.result.id;
  const t1 = await call('create_text', { x: 20020, y: 20030, text: '中文测试 ABC', fontSize: 34, fontWeight: 900, fontColor: { r: 0, g: 0, b: 0, a: 1 }, parentId: fid });
  console.log('text', JSON.stringify(t1).slice(0, 160));
  const t2 = await call('create_text', { x: 20020, y: 20090, text: '独立游戏开发者 · 微信小游戏', fontSize: 16, fontWeight: 400, fontColor: { r: 0, g: 0, b: 0, a: 1 }, parentId: fid });
  console.log('text2', JSON.stringify(t2).slice(0, 160));
  await sleep(500);
  const ex = await call('export_node_as_image', { nodeId: fid, scale: 2 }, 30000);
  if (ex.result && ex.result.imageData) {
    fs.writeFileSync('C:/Users/程国栋/Desktop/new-chat/cn-test.png', Buffer.from(ex.result.imageData, 'base64'));
    console.log('saved cn-test.png');
  } else console.log('export raw', JSON.stringify(ex).slice(0, 300));
  await call('delete_node', { nodeId: fid });
  ws.close(); process.exit(0);
})();
