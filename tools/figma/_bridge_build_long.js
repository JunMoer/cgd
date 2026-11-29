const fs = require('fs');
const WS = require('C:/Users/程国栋/AppData/Local/figma-talk-mcp/node_modules/ws');
const spec = JSON.parse(fs.readFileSync('C:/Users/程国栋/Desktop/new-chat/figma/spec.json', 'utf8'));
const NAMES = ['00 // HOME', '01 // FEATURED_GAMES', '02 // STACK', '03 // DEVLOG', '04 // ABOUT_ME', '05 // SHIP_LOG'];
const Y0 = 80, GAP = 80, H = 900;
const TOTAL_H = Y0 * 2 + H * 6 + GAP * 5;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

(async () => {
  const ws = new WS('ws://127.0.0.1:3055');
  await new Promise((r) => ws.on('open', r));
  const waiters = new Map();
  ws.on('message', (raw) => { let d; try { d = JSON.parse(raw.toString()); } catch { return; } const m = d.message; if (m && m.id && waiters.has(m.id)) { waiters.get(m.id)(m); waiters.delete(m.id); } });
  ws.send(JSON.stringify({ type: 'join', channel: 'doubao-canvas' })); await sleep(300);
  let seq = 0;
  const call = (cmd, params, t = 20000) => new Promise((res) => { const id = 'L' + (++seq); waiters.set(id, res); ws.send(JSON.stringify({ type: 'message', message: { id, command: cmd, params } })); setTimeout(() => { if (waiters.has(id)) { waiters.delete(id); res({ error: 'TIMEOUT' }); } }, t); });

  const hex = (h) => { const s = h.replace('#', ''); return { r: parseInt(s.slice(0, 2), 16) / 255, g: parseInt(s.slice(2, 4), 16) / 255, b: parseInt(s.slice(4, 6), 16) / 255, a: 1 }; };
  const col = (c, alpha) => c ? { r: c.r, g: c.g, b: c.b, a: alpha === undefined ? c.a : alpha } : null;

  const parent = await call('create_frame', { x: 0, y: 0, width: 1440, height: TOTAL_H, name: 'Desktop - 1440px (Neo-Brutalist 完整长页面) // V2', fillColor: hex('#F4F3EE'), parentId: '0:1' }, 30000);
  if (!parent.result || !parent.result.id) { console.log('PARENT FAIL', JSON.stringify(parent)); process.exit(1); }
  const pid = parent.result.id;
  console.log('PARENT', pid, TOTAL_H);

  for (let si = 0; si < 6; si++) {
    const s = spec.screens[si];
    const y = Y0 + si * (H + GAP);
    console.log('=== screen', si, s.nodes.length, 'nodes at y', y);
    const fr = await call('create_frame', { x: 0, y, width: 1440, height: 900, name: NAMES[si], fillColor: hex(s.bg), parentId: pid }, 30000);
    if (!fr.result || !fr.result.id) { console.log('FRAME FAIL', JSON.stringify(fr).slice(0, 300)); continue; }
    const fid = fr.result.id;
    const ordered = [
      ...s.nodes.filter(n => n.t === 'r'),
      ...s.nodes.filter(n => n.t === 'txt' && !n.word),
      ...s.nodes.filter(n => n.t === 'img')
    ];
    let count = 0;
    for (const nd of ordered) {
      if (si === 5 && nd.x >= 410 && nd.x < 500 && nd.y >= 490 && nd.y < 580) continue;
      count++;
      if (nd.t === 'r') {
        if (nd.y >= 195 && nd.y <= 203 && nd.h >= 26 && nd.h <= 32 && nd.w >= 70 && nd.w <= 110 && nd.x >= 480 && nd.x <= 1000) continue;
        const fill = nd.fill ? col(nd.fill) : { r: 1, g: 1, b: 1, a: 0.001 };
        const stroke = nd.border ? col(nd.border) : null;
        const sw = stroke ? Math.max(1, Math.round(Math.max(...(nd.sides || [1]))) * 2) / 2 : undefined;
        const r = await call('create_frame', {
          x: Math.round(nd.x * 10) / 10, y: Math.round(nd.y * 10) / 10,
          width: Math.max(0.1, Math.round(nd.w * 10) / 10), height: Math.max(0.1, Math.round(nd.h * 10) / 10),
          name: 'card', fillColor: fill, strokeColor: stroke || undefined, strokeWeight: sw, parentId: fid
        });
        if (r.result && r.result.id && nd.radius) await call('set_corner_radius', { nodeId: r.result.id, radius: Math.min(nd.radius, Math.min(nd.w, nd.h) / 2) });
      } else if (nd.t === 'txt') {
        let tcol = col(nd.color, nd.color && nd.color.a !== undefined ? nd.color.a : 1);
        if (si === 4 && nd.size >= 50) tcol = { r: 0.90, g: 0.89, b: 0.86, a: 1 };
        await call('create_text', {
          x: Math.round((nd.text === 'OPEN TO COLLAB' ? nd.x - 9 : nd.x) * 10) / 10, y: Math.round(nd.y * 10) / 10,
          text: nd.text, fontSize: Math.max(1, Math.round(nd.size * 10) / 10),
          fontWeight: nd.weight || 400, fontColor: tcol,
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
          name: 'cover', fillColor: { ...base, a: 1 }, parentId: fid
        });
      }
      if (count % 50 === 0) console.log('  ...', count);
    }
    if (si === 2) {
      for (let i = 0; i < 8; i++) {
        const h = 8 + i * 4;
        await call('create_frame', { x: 570 + i * 39, y: 776 - h, width: 27, height: h, name: 'chart-bar', fillColor: i < 1 ? { r: 0, g: 0.82, b: 1, a: 1 } : { r: 0, g: 0, b: 0, a: 1 }, parentId: fid });
      }
      const hs = [12, 24, 9, 32, 16, 28, 10, 36, 14, 30, 8, 22, 26, 12, 18, 6];
      for (let i = 0; i < hs.length; i++) {
        await call('create_frame', { x: 1006 + i * 18, y: 760 - hs[i] / 2, width: 9, height: hs[i], name: 'wave-bar', fillColor: { r: 0, g: 0, b: 0, a: 1 }, parentId: fid });
      }
    }
    console.log('screen', si, 'done', count, 'layers');
    await sleep(600);
  }

  await sleep(1500);
  const ex = await call('export_node_as_image', { nodeId: pid, scale: 0.35 }, 90000);
  if (ex.result && ex.result.imageData) { fs.writeFileSync('C:/Users/程国栋/Desktop/new-chat/figma/long-page.png', Buffer.from(ex.result.imageData, 'base64')); console.log('exported long page'); }
  else console.log('export fail', JSON.stringify(ex).slice(0, 300));
  console.log('PARENT_ID', pid);
  ws.close(); process.exit(0);
})();
