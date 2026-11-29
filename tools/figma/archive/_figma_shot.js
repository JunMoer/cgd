const http = require('http');
const fs = require('fs');
const WS = require('C:/Users/程国栋/AppData/Local/figma-talk-mcp/node_modules/ws');
const PORT = 9333;
const DIR = 'C:/Users/程国栋/Desktop/new-chat/figma/';
const getJson = (url) => new Promise((res, rej) => { http.get(url, (r) => { let d = ''; r.on('data', (c) => d += c); r.on('end', () => { try { res(JSON.parse(d)); } catch (e) { rej(e); } }); }).on('error', rej); });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
(async () => {
  let list = [];
  for (let i = 0; i < 40; i++) { try { list = await getJson(`http://127.0.0.1:${PORT}/json/list`); if (list.length) break; } catch (e) {} await sleep(250); }
  const page = list.find((t) => t.type === 'page');
  const ws = new WS(page.webSocketDebuggerUrl, { perMessageDeflate: false, maxPayload: 100 * 1024 * 1024 });
  await new Promise((r) => ws.on('open', r));
  let id = 0; const pending = new Map();
  ws.on('message', (raw) => { const m = JSON.parse(raw.toString()); if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); } });
  const cmd = (method, params = {}) => new Promise((res) => { const mid = ++id; pending.set(mid, res); ws.send(JSON.stringify({ id: mid, method, params })); });
  const ev = async (expr) => (await cmd('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true })).result.result.value;
  const shot = async (n) => { const s = await cmd('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false }); fs.writeFileSync(DIR + n, Buffer.from(s.result.data, 'base64')); };
  const wheel = async () => {
    await cmd('Input.dispatchMouseEvent', { type: 'mouseWheel', x: 720, y: 895, deltaX: 0, deltaY: 120, pointerType: 'mouse' });
  };
  await cmd('Page.enable'); await cmd('Runtime.enable');
  await cmd('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 2, mobile: false });
  await cmd('Page.navigate', { url: 'file:///C:/Users/%E7%A8%8B%E5%9B%BD%E6%A0%8B/Desktop/new-chat/index.html' });
  await sleep(3000);
  await ev('document.body.classList.remove("has-cursor")');
  await ev('document.fonts.ready');
  await cmd('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 720, y: 895 });
  await sleep(300);
  for (let n = 0; n < 6; n++) {
    if (n > 0) {
      await wheel();
      await sleep(n === 5 ? 1900 : 1300);
    } else {
      await sleep(400);
    }
    const info = await ev('JSON.stringify({y:pageYOffset,vh:innerHeight})');
    console.log(n, info);
    await shot('s' + n + '.png');
  }
  ws.close(); process.exit(0);
})();
