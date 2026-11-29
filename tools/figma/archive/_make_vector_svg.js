const fs = require('fs');
const spec = JSON.parse(fs.readFileSync('C:/Users/程国栋/Desktop/new-chat/figma/spec.json', 'utf8'));
const outDir = 'C:/Users/程国栋/Desktop/new-chat/figma-vector/';
fs.mkdirSync(outDir, { recursive: true });
const NAMES = ['00-HOME', '01-GAMES', '02-STACK', '03-DEVLOG', '04-ABOUT', '05-SHIP'];
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const rgba = (c, extra) => {
  if (!c) return 'none';
  const r = Math.round(c.r * 255), g = Math.round(c.g * 255), b = Math.round(c.b * 255);
  const a = c.a === undefined ? 1 : c.a;
  return `rgba(${r},${g},${b},${Math.round(a * 1000) / 1000})`;
};
const fam = (k) => k === 'MONO' ? 'Roboto Mono' : k === 'CJK' ? 'Noto Sans SC' : 'Inter';

for (let si = 0; si < spec.screens.length; si++) {
  const s = spec.screens[si];
  const parts = [];
  parts.push(`<rect x="0" y="0" width="1440" height="900" fill="${s.bg}"/>`);
  const ordered = [
    ...s.nodes.filter(n => n.t === 'r'),
    ...s.nodes.filter(n => n.t === 'txt' && n.word),
    ...s.nodes.filter(n => n.t === 'txt' && !n.word),
    ...s.nodes.filter(n => n.t === 'img')
  ];
  for (const nd of ordered) {
    if (si === 5 && nd.x >= 410 && nd.x < 500 && nd.y >= 490 && nd.y < 580) continue;
    if (nd.t === 'r') {
      const fill = nd.fill ? rgba(nd.fill) : 'none';
      const stroke = nd.border ? rgba(nd.border) : 'none';
      const sw = nd.border ? (nd.sides && nd.sides.length === 1 ? nd.sides[0] : Math.max(...(nd.sides || [1]))) : 0;
      const op = nd.op !== undefined && nd.op < 1 ? ` opacity="${nd.op}"` : '';
      parts.push(`<rect x="${nd.x}" y="${nd.y}" width="${Math.max(0.1, nd.w)}" height="${Math.max(0.1, nd.h)}" rx="${nd.radius || 0}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"${op}/>`);
    } else if (nd.t === 'txt') {
      if (!nd.text) continue;
      const anchor = nd.align === 'right' ? 'end' : nd.align === 'center' ? 'middle' : 'start';
      const tx = nd.align === 'right' ? nd.x + nd.w : nd.align === 'center' ? nd.x + nd.w / 2 : nd.x;
      const ty = nd.y + nd.size * (nd.family === 'CJK' ? 0.86 : 0.8);
      const op = nd.op !== undefined && nd.op < 1 ? ` fill-opacity="${nd.op}"` : '';
      if (nd.word) {
        parts.push(`<text x="${tx}" y="${ty}" font-family="${fam(nd.family)}" font-size="${nd.size}" font-weight="${nd.weight}" text-anchor="${anchor}" fill="none" stroke="rgba(20,20,18,0.10)" stroke-width="${nd.stroke || 1}" letter-spacing="${nd.ls || 0}">${esc(nd.text)}</text>`);
      } else {
        const col = rgba(nd.color);
        parts.push(`<text x="${tx}" y="${ty}" font-family="${fam(nd.family)}" font-size="${nd.size}" font-weight="${nd.weight}" text-anchor="${anchor}" fill="${col}"${op} letter-spacing="${nd.ls || 0}">${esc(nd.text)}</text>`);
      }
    } else if (nd.t === 'img') {
      if (/grain/.test(nd.src)) continue;
      let p = '';
      try { p = decodeURIComponent(new URL(nd.src).pathname).replace(/^\//, ''); } catch (e) { continue; }
      p = p.replace(/\//g, '\\');
      let data = '';
      try {
        const buf = fs.readFileSync(p);
        const mime = /\.png$/i.test(p) ? 'image/png' : 'image/jpeg';
        data = `data:${mime};base64,${buf.toString('base64')}`;
      } catch (e) { continue; }
      parts.push(`<image x="${nd.x}" y="${nd.y}" width="${Math.max(0.1, nd.w)}" height="${Math.max(0.1, nd.h)}" preserveAspectRatio="xMidYMid slice" href="${data}"/>`);
    }
  }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1440" height="900" viewBox="0 0 1440 900">${parts.join('')}</svg>`;
  fs.writeFileSync(outDir + NAMES[si] + '.svg', svg);
  console.log(NAMES[si], Math.round(svg.length / 1024) + 'KB');
}
