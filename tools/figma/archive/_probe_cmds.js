const WS = require('C:/Users/程国栋/AppData/Local/figma-talk-mcp/node_modules/ws');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const cmds = ['set_image_fill','create_rectangle','create_text','set_fill_color','set_stroke_color','move_node','resize_node','delete_node','delete_multiple_nodes','set_corner_radius','rename_node','create_section','set_parent','clone_node','scan_text_nodes','set_multiple_text_contents','export_node_as_image','create_page','set_opacity','rotate_node','set_effects','set_image','create_image'];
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
  let seq = 0;
  const call = (cmd, params) => new Promise((res) => {
    const id = 'p' + (++seq);
    waiters.set(id, res);
    ws.send(JSON.stringify({ type: 'message', message: { id, command: cmd, params } }));
    setTimeout(() => { if (waiters.has(id)) { waiters.delete(id); res({ error: 'NO_RESPONSE' }); } }, 5000);
  });
  for (const c of cmds) {
    const r = await call(c, {});
    const out = r.error ? ('ERR ' + r.error) : 'OK';
    console.log(c, '=>', out.slice(0, 80));
  }
  ws.close(); process.exit(0);
})();
