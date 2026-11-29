const WS = require('C:/Users/程国栋/AppData/Local/figma-talk-mcp/node_modules/ws');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
(async () => {
  const ws = new WS('ws://127.0.0.1:3055');
  await new Promise((r) => ws.on('open', r));
  const waiters = new Map();
  ws.on('message', (raw) => {
    let d; try { d = JSON.parse(raw.toString()); } catch { return; }
    const m = d.message;
    if (m && m.id && waiters.has(m.id)) { waiters.get(m.id)(m); waiters.delete(m.id); }
  });
  ws.send(JSON.stringify({ type: 'join', channel: 'doubao-canvas' }));
  await sleep(300);
  const call = (id, command, params) => new Promise((res) => {
    waiters.set(id, res);
    ws.send(JSON.stringify({ type: 'message', message: { id, command, params } }));
    setTimeout(() => { waiters.delete(id); res({ error: 'NO_RESPONSE' }); }, 8000);
  });
  const del = await call('d1', 'delete_node', { nodeId: '86:26' });
  console.log('delete 86:26 =>', JSON.stringify(del).slice(0, 200));
  ws.close(); process.exit(0);
})();
