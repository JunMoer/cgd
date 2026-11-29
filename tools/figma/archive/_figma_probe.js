const WS = require('C:/Users/程国栋/AppData/Local/figma-talk-mcp/node_modules/ws');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
(async () => {
  const ws = new WS('ws://127.0.0.1:3055');
  await new Promise((r) => ws.on('open', r));
  let done = false;
  ws.on('message', (raw) => {
    let d; try { d = JSON.parse(raw.toString()); } catch { return; }
    if (d.type === 'system' && typeof d.message === 'string') console.log('[sys]', d.message);
    const m = d.message;
    if (m && m.id === 'probe1') { console.log(JSON.stringify(m.result, null, 1).slice(0, 2000)); done = true; }
  });
  ws.send(JSON.stringify({ type: 'join', channel: 'doubao-canvas' }));
  await sleep(400);
  ws.send(JSON.stringify({ type: 'message', message: { id: 'probe1', command: 'get_document_info', params: {} } }));
  await sleep(4000);
  ws.close(); process.exit(0);
})();
