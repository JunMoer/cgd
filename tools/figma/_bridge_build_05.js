const fs = require('fs');
const WS = require('C:/Users/程国栋/AppData/Local/figma-talk-mcp/node_modules/ws');
const spec = JSON.parse(fs.readFileSync('C:/Users/程国栋/Desktop/new-chat/figma/spec5.json', 'utf8'));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
(async () => {
  const ws = new WS('ws://127.0.0.1:3055');
  await new Promise((r) => ws.on('open', r));
  const waiters = new Map();
  ws.on('message', (raw) => { let d; try { d = JSON.parse(raw.toString()); } catch { return; } const m = d.message; if (m && m.id && waiters.has(m.id)) { waiters.get(m.id)(m); waiters.delete(m.id); } });
  ws.send(JSON.stringify({ type: 'join', channel: 'doubao-canvas' })); await sleep(300);
  let seq = 0;
  const call = (cmd, params, t = 20000) => new Promise((res) => { const id = 'F' + (++seq); waiters.set(id, res); ws.send(JSON.stringify({ type: 'message', message: { id, command: cmd, params } })); setTimeout(() => { if (waiters.has(id)) { waiters.delete(id); res({ error: 'TIMEOUT' }); } }, t); });
  const col = (c, alpha) => c ? { r: c.r, g: c.g, b: c.b, a: alpha === undefined ? c.a : alpha } : null;

  console.log('delete old 05');
  await call('delete_node', { nodeId: '90:2585' });
  await sleep(600);

  const fr = await call('create_frame', { x: 0, y: 4980, width: 1440, height: 900, name: '05 // SHIP_LOG', fillColor: { r: 0.043, g: 0.043, b: 0.043, a: 1 }, parentId: '86:1633' }, 30000);
  if (!fr.result || !fr.result.id) { console.log('FAIL', JSON.stringify(fr)); process.exit(1); }
  const fid = fr.result.id;
  console.log('new 05', fid);

  const ordered = [
    ...spec.nodes.filter(n => n.t === 'r'),
    ...spec.nodes.filter(n => n.t === 'txt' && !n.word),
    ...spec.nodes.filter(n => n.t === 'img')
  ];
  let count = 0;
  for (const nd of ordered) {
    count++;
    if (nd.t === 'r') {
      const fill = nd.fill ? col(nd.fill) : { r: 1, g: 1, b: 1, a: 0.001 };
      let stroke = nd.border ? col(nd.border) : null;
      if (nd.w >= 1200 && nd.h >= 500 && nd.border && nd.border.r < 0.35) stroke = { r: 1, g: 1, b: 1, a: 0.55 };
      const sw = stroke ? Math.max(1, Math.round(Math.max(...(nd.sides || [1]))) * 2) / 2 : undefined;
      const r = await call('create_frame', {
        x: Math.round(nd.x * 10) / 10, y: Math.round(nd.y * 10) / 10,
        width: Math.max(0.1, Math.round(nd.w * 10) / 10), height: Math.max(0.1, Math.round(nd.h * 10) / 10),
        name: 'card', fillColor: fill, strokeColor: stroke || undefined, strokeWeight: sw, parentId: fid
      });
      if (r.result && r.result.id && nd.radius) await call('set_corner_radius', { nodeId: r.result.id, radius: Math.min(nd.radius, Math.min(nd.w, nd.h) / 2) });
    } else if (nd.t === 'txt') {
      await call('create_text', {
        x: Math.round(nd.x * 10) / 10, y: Math.round(nd.y * 10) / 10,
        text: nd.text, fontSize: Math.max(1, Math.round(nd.size * 10) / 10),
        fontWeight: nd.weight || 400,
        fontColor: col(nd.color, nd.color && nd.color.a !== undefined ? nd.color.a : 1),
        name: (nd.text || 'text').slice(0, 24), parentId: fid
      });
    } else if (nd.t === 'img') {
      if (/grain/.test(nd.src)) continue;
      const base = /ember/.test(nd.src) ? { r: 0.298, g: 0.310, b: 0.333 }
        : /timegap/.test(nd.src) ? { r: 0.02, g: 0.02, b: 0.02 }
        : /tavern/.test(nd.src) ? { r: 0.439, g: 0.263, b: 0.212 }
        : /chain/.test(nd.src) ? { r: 0.675, g: 0.694, b: 0.439 }
        : { r: 0.267, g: 0.271, b: 0.275 };
      await call('create_frame', {
        x: Math.round(nd.x * 10) / 10, y: Math.round(nd.y * 10) / 10,
        width: Math.max(0.1, Math.round(nd.w * 10) / 10), height: Math.max(0.1, Math.round(nd.h * 10) / 10),
        name: 'cover', fillColor: { ...base, a: 1 },
        strokeColor: { r: 1, g: 1, b: 1, a: 0.38 }, strokeWeight: 1, parentId: fid
      });
    }
  }
  console.log('layers', count);
  await sleep(1200);
  const ex = await call('export_node_as_image', { nodeId: fid, scale: 1 }, 60000);
  if (ex.result && ex.result.imageData) { fs.writeFileSync('C:/Users/程国栋/Desktop/new-chat/figma/board-5-v2.png', Buffer.from(ex.result.imageData, 'base64')); console.log('exported'); }
  console.log('ID', fid);
  ws.close(); process.exit(0);
})();
