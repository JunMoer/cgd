const BASE = 'http://localhost:3057';
const SCREEN_W = 1440, SCREEN_H = 900;
const GAP = 80, START_Y = 4200;
const NAMES = ['00 // HOME', '01 // GAMES', '02 // STACK', '03 // DEVLOG', '04 // ABOUT', '05 // SHIP'];

const FONT_SETS = {
  SANS: ['Inter'],
  MONO: ['Roboto Mono'],
  CJK: ['Microsoft YaHei', 'Noto Sans SC', 'Source Han Sans SC', 'PingFang SC', 'Noto Sans CJK SC'],
};

figma.showUI(__html__, { width: 360, height: 420 });

function log(msg) {
  try { figma.ui.postMessage({ type: 'log', msg: msg }); } catch (e) {}
  try { fetch(BASE + '/log?msg=' + encodeURIComponent(msg)); } catch (e) {}
  console.log(msg);
}

let fontList = [];
function styleFor(weight, styles) {
  const wanted = weight >= 900 ? ['Black', 'ExtraBold', 'Extra Bold', 'Bold']
    : weight >= 700 ? ['Bold', 'SemiBold', 'Semi Bold', 'Medium']
    : weight >= 500 ? ['Medium', 'SemiBold', 'Regular']
    : ['Regular', 'Medium'];
  for (const w of wanted) if (styles.includes(w)) return w;
  return styles[0];
}
async function pickFont(kind, weight) {
  const families = FONT_SETS[kind] || FONT_SETS.SANS;
  for (const fam of families) {
    const styles = fontList.filter((f) => f.fontName.family === fam).map((f) => f.fontName.style);
    if (!styles.length) continue;
    const fontName = { family: fam, style: styleFor(weight, styles) };
    try { await figma.loadFontAsync(fontName); return fontName; } catch (e) {}
  }
  const fallback = { family: 'Inter', style: styleFor(weight, ['Regular', 'Medium', 'Bold', 'Black']) };
  await figma.loadFontAsync(fallback);
  return fallback;
}
function paint(c) { return { type: 'SOLID', color: { r: c.r, g: c.g, b: c.b }, opacity: c.a === undefined ? 1 : c.a }; }
function baseName(src) { const s = src.split('?')[0]; const parts = s.split('/'); return decodeURIComponent(parts[parts.length - 1]); }

(async () => {
  try {
    log('插件启动');
    fontList = await figma.listAvailableFontsAsync();
    log('可用字体 ' + fontList.length);
    const res = await fetch(BASE + '/spec.json');
    const spec = await res.json();
    log('规格载入，屏幕 ' + spec.screens.length);
    await figma.currentPage.loadAsync();
    for (const child of [...figma.currentPage.children]) {
      if (NAMES.includes(child.name)) { try { child.remove(); } catch (e) {} }
    }
    const frames = [];
    const imageCache = new Map();

    for (let i = 0; i < spec.screens.length; i++) {
      const s = spec.screens[i];
      const frame = figma.createFrame();
      frame.name = NAMES[i];
      frame.x = i * (SCREEN_W + GAP);
      frame.y = START_Y;
      frame.resize(SCREEN_W, SCREEN_H);
      frame.clipsContent = true;
      const bgc = s.bg === '#0B0B0B' ? { r: 0.043, g: 0.043, b: 0.043 } : { r: 0.957, g: 0.953, b: 0.933 };
      frame.fills = [{ type: 'SOLID', color: bgc }];
      frames.push(frame);

      for (const nd of s.nodes) {
        try {
          if (nd.t === 'img') {
            const name = baseName(nd.src);
            if (!name) continue;
            let image = imageCache.get(name);
            if (!image) {
              const r2 = await fetch(BASE + '/img/' + encodeURIComponent(name));
              if (!r2.ok) continue;
              const buf = await r2.arrayBuffer();
              image = figma.createImage(new Uint8Array(buf));
              imageCache.set(name, image);
            }
            const rect = figma.createRectangle();
            rect.name = 'IMG ' + name;
            rect.x = nd.x; rect.y = nd.y; rect.resize(Math.max(1, nd.w), Math.max(1, nd.h));
            rect.fills = [{ type: 'IMAGE', imageHash: image.hash, scaleMode: /grain/.test(name) ? 'TILE' : 'FILL' }];
            if (nd.radius) rect.cornerRadius = nd.radius;
            if (nd.op !== undefined && nd.op < 1) rect.opacity = nd.op;
            frame.appendChild(rect);
          } else if (nd.t === 'r') {
            const rect = figma.createRectangle();
            rect.name = nd.fill ? 'BLOCK' : 'BORDER';
            rect.x = nd.x; rect.y = nd.y; rect.resize(Math.max(1, nd.w), Math.max(1, nd.h));
            rect.fills = nd.fill ? [paint(nd.fill)] : [];
            if (nd.border) {
              rect.strokes = [paint(nd.border)];
              if (nd.sides && nd.sides.length === 4) {
                rect.strokeWeight = 1;
                rect.strokeTopWeight = Math.max(0, nd.sides[0]);
                rect.strokeRightWeight = Math.max(0, nd.sides[1]);
                rect.strokeBottomWeight = Math.max(0, nd.sides[2]);
                rect.strokeLeftWeight = Math.max(0, nd.sides[3]);
              } else {
                rect.strokeWeight = nd.sides ? nd.sides[0] : 1;
              }
              rect.strokeAlign = 'INSIDE';
            }
            if (nd.radius) rect.cornerRadius = nd.radius;
            if (nd.op !== undefined && nd.op < 1) rect.opacity = nd.op;
            frame.appendChild(rect);
          } else if (nd.t === 'txt') {
            const fontName = await pickFont(nd.family, nd.weight);
            const t = figma.createText();
            t.fontName = fontName;
            t.characters = nd.text;
            t.fontSize = Math.max(1, nd.size);
            if (nd.lh) t.lineHeight = { unit: 'PIXELS', value: nd.lh };
            if (nd.ls) t.letterSpacing = { unit: 'PIXELS', value: nd.ls };
            t.textAutoResize = 'NONE';
            t.resize(Math.max(2, nd.w + 12), Math.max(2, nd.h + 4));
            t.x = nd.x - 1; t.y = nd.y - 1;
            t.textAlignHorizontal = nd.align === 'right' ? 'RIGHT' : nd.align === 'center' ? 'CENTER' : 'LEFT';
            t.textAlignVertical = 'CENTER';
            if (nd.word) {
              t.fills = [];
              t.strokes = [{ type: 'SOLID', color: { r: 0.35, g: 0.35, b: 0.32 }, opacity: 1 }];
              t.strokeWeight = Math.max(1, nd.stroke || 1);
              t.strokeAlign = 'OUTSIDE';
              t.opacity = 0.16;
            } else {
              const col = nd.color || { r: 0, g: 0, b: 0, a: 1 };
              t.fills = [{ type: 'SOLID', color: { r: col.r, g: col.g, b: col.b }, opacity: col.a === undefined ? 1 : col.a }];
              if (nd.op !== undefined && nd.op < 1) t.opacity = nd.op;
            }
            t.name = nd.text.slice(0, 28) || 'TEXT';
            frame.appendChild(t);
          }
        } catch (e) { log('节点失败 ' + nd.t + ' ' + e.message); }
      }
      log('画板 ' + i + ' 完成，' + s.nodes.length + ' 层');
    }
    figma.viewport.scrollAndZoomIntoView(frames);
    for (let i = 0; i < frames.length; i++) {
      try {
        const bytes = await frames[i].exportAsync({ format: 'PNG', constraint: { type: 'SCALE', value: 1 } });
        await fetch(BASE + '/upload?name=s' + i, { method: 'POST', body: bytes });
        log('回传 s' + i);
      } catch (e) { log('回传失败 ' + i + ' ' + e.message); }
    }
    log('全部完成');
    figma.notify('已重建 6 个矢量画板');
  } catch (e) {
    log('错误：' + (e && e.message ? e.message : e));
    figma.notify('重建失败：' + (e && e.message ? e.message : e), { error: true });
  }
})();
