const http = require('http');
const WS = require('C:/Users/程国栋/AppData/Local/figma-talk-mcp/node_modules/ws');
const getJson = (url) => new Promise((res, rej) => { http.get(url, (r) => { let d = ''; r.on('data', (c) => d += c); r.on('end', () => { try { res(JSON.parse(d)); } catch (e) { rej(e); } }); }).on('error', rej); });
(async () => {
  const list = await getJson('http://127.0.0.1:9333/json/list');
  const page = list.find(t => t.type === 'page');
  const ws = new WS(page.webSocketDebuggerUrl, { perMessageDeflate: false });
  await new Promise(r => ws.on('open', r));
  let id = 0; const pending = new Map();
  ws.on('message', raw => { const m = JSON.parse(raw.toString()); if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); } });
  const cmd = (method, params = {}) => new Promise(res => { const mid = ++id; pending.set(mid, res); ws.send(JSON.stringify({ id: mid, method, params })); });
  const ev = async (expr) => (await cmd('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true })).result.result.value;
  console.log(await ev(`(function(){
    const r=document.querySelector('#s5'); if(!r) return 'no s5';
    const all=[...r.querySelectorAll('*')];
    let paper=0, vis=0, check=0, op=0;
    for(const el of all){ let p=el; let inP=false; while(p){ if(p.classList&&p.classList.contains('s5-paper')){inP=true;break;} p=p.parentElement;} if(inP) paper++; }
    for(const el of all){ if(!el.checkVisibility) continue; if(el.checkVisibility({opacityProperty:true,visibilityProperty:true})) check++; }
    for(const el of all){ const cs=getComputedStyle(el); if(parseFloat(cs.opacity)>=0.01) op++; }
    return JSON.stringify({total:all.length,paper,check,op,body:r.innerHTML.length});
  })()`));
  ws.close(); process.exit(0);
})();
