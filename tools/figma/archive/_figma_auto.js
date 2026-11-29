const fs = require('fs');
const WS = require('C:/Users/程国栋/AppData/Local/figma-talk-mcp/node_modules/ws');
const DIR = 'C:/Users/程国栋/Desktop/new-chat/figma/';
const LOG = 'C:/Users/程国栋/Desktop/new-chat/figma-build.log';
const NAMES = ['00 // HOME', '01 // GAMES', '02 // STACK', '03 // DEVLOG', '04 // ABOUT', '05 // SHIP'];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const log = (s) => { const line = new Date().toISOString() + ' ' + s; console.log(line); fs.appendFileSync(LOG, line + '\n'); };
function connect() {
  return new Promise((resolve, reject) => {
    const ws = new WS('ws://127.0.0.1:3055', { maxPayload: 100 * 1024 * 1024 });
    ws.on('open', () => resolve(ws));
    ws.on('error', reject);
  });
}
(async () => {
  fs.writeFileSync(LOG, '');
  log('v2 waiting: need desktop dev plugin with set_image_fill');
  let ws = null, initial = null;
  for (let attempt = 0; attempt < 240 && !ws; attempt++) {
    let socket;
    try { socket = await connect(); } catch { await sleep(3000); continue; }
    let got = null, cap = null;
    const onMsg = (raw) => {
      let d; try { d = JSON.parse(raw.toString()); } catch { return; }
      const m = d.message;
      if (!m || !m.id) return;
      if (m.id === 'probe') got = m;
      if (m.id === 'cap') cap = m;
    };
    socket.on('message', onMsg);
    socket.send(JSON.stringify({ type: 'join', channel: 'doubao-canvas' }));
    await sleep(250);
    socket.send(JSON.stringify({ type: 'message', message: { id: 'probe', command: 'get_document_info', params: {} } }));
    socket.send(JSON.stringify({ type: 'message', message: { id: 'cap', command: 'set_image_fill', params: {} } }));
    const t0 = Date.now();
    while ((!got || !cap) && Date.now() - t0 < 4000) await sleep(150);
    socket.off('message', onMsg);
    if (got && got.result && cap) {
      const err = cap.error || '';
      if (/Unknown command/i.test(err)) { log('old plugin connected, keep waiting'); try { socket.close(); } catch {} await sleep(4000); continue; }
      ws = socket; initial = got.result;
      log('plugin ready: page=' + initial.name + ' children=' + initial.children.length + ' cap=' + (err || 'ok'));
    } else {
      try { socket.close(); } catch {}
      await sleep(3000);
    }
  }
  if (!ws) { log('NO USABLE PLUGIN'); process.exit(1); }

  let seq = 0;
  const waiters = new Map();
  ws.on('message', (raw) => {
    let d; try { d = JSON.parse(raw.toString()); } catch { return; }
    const m = d.message;
    if (m && m.id && waiters.has(m.id)) { waiters.get(m.id)(m); waiters.delete(m.id); }
  });
  const call = (command, params, timeout = 180000) => new Promise((resolve, reject) => {
    const id = 'b' + (++seq);
    waiters.set(id, (m) => (m.error ? reject(new Error(m.error)) : resolve(m.result)));
    ws.send(JSON.stringify({ type: 'message', message: { id, command, params } }));
    setTimeout(() => { if (waiters.has(id)) { waiters.delete(id); reject(new Error('timeout ' + command)); } }, timeout);
  });
  try {
    try { await call('delete_node', { nodeId: '86:26' }); log('removed stray frame 86:26'); } catch (e) { log('stray delete skip: ' + e.message); }
    for (let i = 0; i < 6; i++) {
      const img = fs.readFileSync(DIR + 's' + i + '.png').toString('base64');
      const frame = await call('create_frame', {
        x: i * 1520, y: 4200, width: 1440, height: 900,
        name: NAMES[i], fillColor: { r: 0.96, g: 0.96, b: 0.94, a: 1 },
      });
      log('frame ' + i + ' -> ' + frame.id);
      await call('set_image_fill', { nodeId: frame.id, imageBase64: img, scaleMode: 'FILL' });
      log('filled ' + i);
    }
    log('ALL DONE');
  } catch (e) { log('BUILD ERROR: ' + e.message); }
  try { ws.close(); } catch {}
  process.exit(0);
})();
