// Captures a scene of the game the way an iPhone shows it: 430 x 932 at 3x = 1290 x 2796,
// through headless Chrome's DevTools protocol (Node 22's built-in WebSocket, no packages).
// Needs the local server on 8791 (preview "mile-marker", or python -m http.server 8791).
//
//   node tools/capture_scene.js <out.png> <route> <node> [archetype] [statsJSON]
//   node tools/capture_scene.js store/screenshots/source/cap-sw_002.png southwest sw_002 drifter '{"tank":62,"wallet":31}'
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');

const [out, route, node, arch = 'drifter', statsJson = '{}', extraQuery = ''] = process.argv.slice(2);
if (!out || !route || !node) { console.error('usage: capture_scene.js <out.png> <route> <node> [archetype] [statsJSON]'); process.exit(1); }
const CHROME = ['C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find(p => fs.existsSync(p));
const PORT = 9333 + Math.floor(Math.random() * 200);
const profile = fs.mkdtempSync(path.join(require('os').tmpdir(), 'mmcap-'));
const chrome = spawn(CHROME, ['--headless=new', `--remote-debugging-port=${PORT}`, `--user-data-dir=${profile}`,
  '--hide-scrollbars', '--disable-gpu', 'about:blank'], { stdio: 'ignore' });
const wait = ms => new Promise(r => setTimeout(r, ms));

(async () => {
  let target;
  for (let i = 0; i < 50 && !target; i++) {
    try { target = (await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json()).find(t => t.type === 'page'); } catch (e) {}
    if (!target) await wait(200);
  }
  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise(r => ws.addEventListener('open', r));
  let id = 0; const pending = {};
  ws.addEventListener('message', m => { const d = JSON.parse(m.data); if (d.id && pending[d.id]) { pending[d.id](d); delete pending[d.id]; } });
  const send = (method, params = {}) => new Promise(r => { const i = ++id; pending[i] = r; ws.send(JSON.stringify({ id: i, method, params })); });
  const evalJs = async expr => { const r = await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true }); if (r.result && r.result.exceptionDetails) throw new Error(JSON.stringify(r.result.exceptionDetails)); return r.result && r.result.result && r.result.result.value; };

  await send('Emulation.setDeviceMetricsOverride', { width: 430, height: 932, deviceScaleFactor: 3, mobile: true });
  await send('Page.enable');
  await send('Page.navigate', { url: `http://127.0.0.1:8791/mile-marker-v2.html?cap=${Date.now()}${extraQuery ? '&' + extraQuery : ''}` });
  await wait(2500);
  // node "roads": the first screen as the iPhone app shows it to a new player (store on,
  // nothing bought yet), instead of a scene.
  const info = node === 'roads' ? await evalJs(`(async () => {
    try { localStorage.clear(); } catch (e) {}
    document.documentElement.classList.add('app');
    window.MMNative = { store: true, platform: 'ios', prices: async () => ({}), owned: async () => [],
      buy: async () => false, restore: async () => [], review() {}, rate() {} };
    renderRoads();
    await new Promise(r => setTimeout(r, 600));
    return { roads: document.querySelectorAll('.rt-card').length };
  })()`) : await evalJs(`(async () => {
    try { localStorage.clear(); } catch (e) {}
    document.documentElement.classList.add('app');
    showTravellers(${JSON.stringify(route)});
    selectedArchetype = ${JSON.stringify(arch)};
    startGame();
    await new Promise(r => setTimeout(r, 400));
    Object.assign(state.stats, ${statsJson});
    loadNode(${JSON.stringify(node)});
    await new Promise(r => setTimeout(r, 600));
    try { skipAnimation(); } catch (e) {}
    await new Promise(r => setTimeout(r, 800));
    try { updateStatsUI(); } catch (e) {}
    return { node: state.currentNode, mile: state.currentMile, choices: document.querySelectorAll('#choices .choice-btn').length };
  })()`);
  await wait(500);
  const shot = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, Buffer.from(shot.result.data, 'base64'));
  console.log(out, JSON.stringify(info));
  ws.close(); chrome.kill();
  try { fs.rmSync(profile, { recursive: true, force: true }); } catch (e) {}
})().catch(e => { console.error(e); chrome.kill(); process.exit(1); });
