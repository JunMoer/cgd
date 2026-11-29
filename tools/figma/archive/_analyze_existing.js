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
  const call = (cmd, params, t = 30000) => new Promise((res) => { const id = 't' + (++seq); waiters.set(id, res); ws.send(JSON.stringify({ type: 'message', message: { id, command: cmd, params } })); setTimeout(() => { if (waiters.has(id)) { waiters.delete(id); res({ error: 'TIMEOUT' }); } }, t); });
  const res = await call('get_node_info', { nodeId: '18:2' }, 40000);
  fs.writeFileSync('C:/Users/程国栋/Desktop/new-chat/figma/existing.json', JSON.stringify(res.result, null, 1));
  const root = res.result;
  const stats = { text: 0, cjk: 0, image: 0, rect: 0, frame: 0, other: 0 };
  const fonts = new Set();
  const cjks = [];
  const walk = (n) => {
    if (!n) return;
    if (n.type === 'TEXT') {
      stats.text++;
      const fam = n.style && n.style.fontFamily;
      if (fam) fonts.add(fam + ' / ' + n.style.fontStyle);
      if (/[\u4e00-\u9fa5]/.test(n.characters || '')) {
        stats.cjk++;
        if (cjks.length < 25) cjks.push({ id: n.id, fam, style: n.style.fontStyle, size: n.style.fontSize, chars: (n.characters || '').slice(0, 40) });
      }
    } else if (n.type === 'RECTANGLE' || n.type === 'ELLIPSE' || n.type === 'VECTOR') stats.rect++;
    else if (n.type === 'FRAME' || n.type === 'GROUP' || n.type === 'COMPONENT' || n.type === 'INSTANCE' || n.type === 'COMPONENT_SET') stats.frame++;
    else stats.other++;
    if ((n.fills || []).some(f => f.type === 'IMAGE')) stats.image++;
    (n.children || []).forEach(walk);
  };
  walk(root);
  console.log(JSON.stringify(stats), 'height', root.absoluteBoundingBox.height);
  console.log('FONTS', [...fonts].join(' | '));
  console.log('CJK', JSON.stringify(cjks, null, 1));
  ws.close(); process.exit(0);
})();
