const fs = require('fs');
const WS = require('C:/Users/程国栋/AppData/Local/figma-talk-mcp/node_modules/ws');
const DIR = 'C:/Users/程国栋/Desktop/new-chat/figma/';
const NAMES = ['00 // HOME', '01 // GAMES', '02 // STACK', '03 // DEVLOG', '04 // ABOUT', '05 // SHIP'];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
(async () => {
  const ws = new WS('ws://127.0.0.1:3055', { maxPayload: 100 * 1024 * 1024 });
  await new Promise((r) => ws.on('open', r));
  let seq = 0;
  const waiters = new Map();
  ws.on('message', (raw) => {
    let d; try { d = JSON.parse(raw.toString()); } catch { return; }
    if (d.type === 'system' && d.message && typeof d.message === 'string') console.log('[sys]', d.message);
    const m = d.message;
    if (m && m.id && waiters.has(m.id)) { waiters.get(m.id)(m); waiters.delete(m.id); }
  });
  const send = (obj) => ws.send(JSON.stringify(obj));
  ws.send(JSON.stringify({ type: 'join', channel: 'doubao-canvas' }));
  await sleep(500);
  const call = (command, params, timeout = 90000) => new Promise((resolve, reject) => {
    const id = 'site-' + (++seq) + '-' + Date.now();
    waiters.set(id, (m) => (m.error ? reject(new Error(m.error)) : resolve(m.result)));
    send({ type: 'message', message: { id, command, params } });
    setTimeout(() => { if (waiters.has(id)) { waiters.delete(id); reject(new Error('timeout: ' + command)); } }, timeout);
  });
  try {
    const doc = await call('get_document_info', {});
    console.log('page:', doc.name, doc.id, 'children:', doc.children.length);
    if (!doc.children.length) {
      try { await call('rename_node', { nodeId: doc.id, name: 'WEB // HIGH-FIDELITY 1440' }); console.log('page renamed'); } catch (e) { console.log('rename skip:', e.message); }
    } else {
      console.log('ABORT: current page is not blank');
      ws.close(); process.exit(2);
    }
    for (let i = 0; i < 6; i++) {
      const img = fs.readFileSync(DIR + 's' + i + '.png').toString('base64');
      const f = await call('create_frame', {
        x: i * 1520, y: 0, width: 1440, height: 900,
        name: NAMES[i], fillColor: { r: 0.96, g: 0.96, b: 0.94, a: 1 },
      });
      console.log('frame', i, JSON.stringify(f));
      await call('set_image_fill', { nodeId: f.id, imageBase64: img, scaleMode: 'FILL' }, 120000);
      console.log('filled', i);
    }
    console.log('DONE');
  } catch (e) { console.log('ERROR:', e.message); }
  ws.close(); process.exit(0);
})();
