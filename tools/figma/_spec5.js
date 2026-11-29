const http = require('http');
const fs = require('fs');
const WS = require('C:/Users/程国栋/AppData/Local/figma-talk-mcp/node_modules/ws');
const PORT = 9333;
const OUT = 'C:/Users/程国栋/Desktop/new-chat/figma/spec5.json';
const getJson = (url) => new Promise((res, rej) => { http.get(url, (r) => { let d = ''; r.on('data', (c) => d += c); r.on('end', () => { try { res(JSON.parse(d)); } catch (e) { rej(e); } }); }).on('error', rej); });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
(async () => {
  let list = [];
  for (let i = 0; i < 40; i++) { try { list = await getJson(`http://127.0.0.1:${PORT}/json/list`); if (list.length) break; } catch (e) {} await sleep(250); }
  const page = list.find((t) => t.type === 'page');
  if (!page) { console.log('NO PAGE'); process.exit(1); }
  const ws = new WS(page.webSocketDebuggerUrl, { perMessageDeflate: false });
  await new Promise((r) => ws.on('open', r));
  let id = 0; const pending = new Map();
  ws.on('message', (raw) => { const m = JSON.parse(raw.toString()); if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); } });
  const cmd = (method, params = {}) => new Promise((res) => { const mid = ++id; pending.set(mid, res); ws.send(JSON.stringify({ id: mid, method, params })); });
  const ev = async (expr) => (await cmd('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true })).result.result.value;
  await cmd('Page.enable'); await cmd('Runtime.enable');
  await cmd('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
  await cmd('Page.navigate', { url: 'file:///C:/Users/%E7%A8%8B%E5%9B%BD%E6%A0%8B/Desktop/new-chat/index.html' });
  await sleep(2800);
  await ev('document.body.classList.remove("has-cursor")');
  await ev('document.fonts.ready');
  const wheel = () => cmd('Input.dispatchMouseEvent', { type: 'mouseWheel', x: 720, y: 895, deltaX: 0, deltaY: 120, pointerType: 'mouse' });
  for (let i = 0; i < 5; i++) { await wheel(); await sleep(1400); }
  await sleep(1800);
  const top = await ev('document.querySelector("#s5").getBoundingClientRect().top');
  console.log('s5 top', top);

  const collectFn = `(function(){
    const root = document.querySelector('#s5');
    if (!root) return [];
    const rr = root.getBoundingClientRect();
    const parseColor = (s) => {
      if (!s) return null;
      const m = s.match(/rgba?\\(([^)]+)\\)/);
      if (!m) return null;
      const p = m[1].split(',').map(v => parseFloat(v));
      return { r: p[0]/255, g: p[1]/255, b: p[2]/255, a: p.length > 3 ? p[3] : 1 };
    };
    const hasCJK = (t) => /[\\u3400-\\u9FFF]/.test(t);
    const px = (v) => parseFloat(v) || 0;
    const nodes = [];
    const inPaper = (el) => { let p = el; while (p) { if (p.classList && p.classList.contains('s5-paper')) return true; p = p.parentElement; } return false; };
    const cls = (el) => el.classList ? Array.from(el.classList).join('.') : '';
    const all = Array.from(root.querySelectorAll('*'));
    for (const el of all) {
      if (inPaper(el) || el.closest('#boot') || cls(el).includes('cursor')) continue;
      const cs = getComputedStyle(el);
      if (cs.display === 'none' || cs.visibility === 'hidden' || parseFloat(cs.opacity) < 0.01) continue;
      if (el.checkVisibility && false) continue;
      let visOk = true;
      for (let p = el; p && p !== root.parentElement; p = p.parentElement) {
        const pcs = getComputedStyle(p);
        if (pcs.display === 'none' || pcs.visibility === 'hidden' || parseFloat(pcs.opacity) < 0.01) { visOk = false; break; }
      }
      if (!visOk) continue;
      const r = el.getBoundingClientRect();
      if (r.width < 1 || r.height < 1) continue;
      if (r.right < rr.left - 2 || r.left > rr.right + 2 || r.bottom < rr.top - 2 || r.top > rr.bottom + 2) continue;
      const x = Math.round((r.left - rr.left) * 10) / 10, y = Math.round((r.top - rr.top) * 10) / 10;
      const w = Math.round(r.width * 10) / 10, h = Math.round(r.height * 10) / 10;
      const op = parseFloat(cs.opacity);
      const radius = px(cs.borderTopLeftRadius);
      const bg = parseColor(cs.backgroundColor);
      const bt = px(cs.borderTopWidth), br = px(cs.borderRightWidth), bb = px(cs.borderBottomWidth), bl = px(cs.borderLeftWidth);
      const bc = parseColor(cs.borderTopColor) || parseColor(cs.borderLeftColor);
      const shadow = cs.boxShadow !== 'none' ? cs.boxShadow : '';
      if (shadow) {
        const parts = shadow.split(/,(?![^(]*\\))/);
        for (const p of parts) {
          const mm = p.match(/(-?[\\d.]+)px\\s+(-?[\\d.]+)px\\s+([\\d.]+)px\\s+([\\d.]+)px\\s+(rgba?[^)]*\\))/);
          if (!mm) continue;
          const sx = px(mm[1]), sy = px(mm[2]);
          const col = parseColor(mm[5]);
          if (col) nodes.push({ t: 'r', x: x + sx, y: y + sy, w, h, fill: col, radius, op });
        }
      }
      if (bg && bg.a > 0.02) nodes.push({ t: 'r', x, y, w, h, fill: bg, radius, op });
      if (bt > 0 || bl > 0 || bb > 0 || br > 0) {
        const sides = [bt, br, bb, bl].every(v => v === bt) ? [bt] : [bt, br, bb, bl];
        nodes.push({ t: 'r', x, y, w, h, fill: null, border: bc, sides, radius, op });
      }
      const bgi = cs.backgroundImage;
      const bm = bgi && bgi.match(/url\\("(.+?)"\\)/);
      if (bm && !bm[1].startsWith('data:')) nodes.push({ t: 'img', x, y, w, h, src: bm[1], radius, op });
      if (el.tagName === 'IMG') {
        const src = el.currentSrc || el.src;
        if (src) nodes.push({ t: 'img', x, y, w, h, src, radius, op, name: el.alt || '' });
      }
      const direct = [];
      for (const ch of el.childNodes) if (ch.nodeType === 3 && ch.textContent.trim()) direct.push(ch);
      if (!direct.length) continue;
      const strokeW = px(cs.webkitTextStrokeWidth) || 0;
      const isWord = el.classList && el.classList.contains('bgword');
      for (const tn of direct) {
        const chars = [];
        const range = document.createRange();
        for (let i = 0; i < tn.textContent.length; i++) {
          const c = tn.textContent[i];
          if (c === '\\n') continue;
          range.setStart(tn, i); range.setEnd(tn, i + 1);
          const cr = range.getClientRects()[0];
          if (!cr || cr.width === 0) continue;
          chars.push({ c, x: cr.left, y: cr.top, w: cr.width, h: cr.height });
        }
        const lines = new Map();
        for (const c of chars) {
          const key = Math.round(c.y / 2);
          if (!lines.has(key)) lines.set(key, []);
          lines.get(key).push(c);
        }
        for (const arr of lines.values()) {
          const text = arr.map(a => a.c).join('').replace(/\\s+$/g, '');
          if (!text.trim()) continue;
          const x0 = Math.min(...arr.map(a => a.x)) - rr.left;
          const y0 = Math.min(...arr.map(a => a.y)) - rr.top;
          const x1 = Math.max(...arr.map(a => a.x + a.w)) - rr.left;
          const y1 = Math.max(...arr.map(a => a.y + a.h)) - rr.top;
          const fam = cs.fontFamily;
          const mono = /mono/i.test(fam);
          const family = hasCJK(text) ? 'CJK' : (mono ? 'MONO' : 'SANS');
          const weight = parseInt(cs.fontWeight) || 400;
          const color = parseColor(cs.color) || { r: 0, g: 0, b: 0, a: 1 };
          const align = cs.textAlign;
          const ls = cs.letterSpacing === 'normal' ? 0 : px(cs.letterSpacing);
          const lh = cs.lineHeight === 'normal' ? 0 : px(cs.lineHeight);
          let out = text;
          if (cs.textTransform === 'uppercase') out = out.toUpperCase();
          nodes.push({ t: 'txt', x: Math.round(x0 * 10) / 10, y: Math.round(y0 * 10) / 10, w: Math.round((x1 - x0) * 10) / 10, h: Math.round((y1 - y0) * 10) / 10, text: out, family, weight, size: px(cs.fontSize), color, align, ls, lh, op: op * color.a, stroke: strokeW, word: isWord });
        }
      }
    }
    return nodes;
  })()`;
  const nodes = await ev(collectFn);
  console.log('nodes', nodes.length);
  fs.writeFileSync(OUT, JSON.stringify({ screen: 5, bg: '#0B0B0B', nodes }, null, 0));
  console.log('bytes', fs.statSync(OUT).size);
  ws.close(); process.exit(0);
})();
