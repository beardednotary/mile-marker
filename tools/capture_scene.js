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

  const CAP_W = Number(process.env.CAP_W) || 430, CAP_H = Number(process.env.CAP_H) || 932;
  await send('Emulation.setDeviceMetricsOverride', { width: CAP_W, height: CAP_H, deviceScaleFactor: 3, mobile: true });
  await send('Page.enable');
  await send('Page.navigate', { url: `http://127.0.0.1:8791/mile-marker-v2.html?cap=${Date.now()}${extraQuery ? '&' + extraQuery : ''}` });
  await wait(2500);
  // node "roads": the first screen as the iPhone app shows it to a new player (store on,
  // nothing bought yet), instead of a scene.
  // node "gallery": every kind of sign the four roads draw, one under the other, built by the
  // same functions the scenes call. route = "day" or "night". For judging a restyle at a glance.
  const GALLERY = [
    "SW_SIGN.paint(['TRADING POST', 'MOCCASINS &middot; ICE', '42 MILES'], { arrow: true })",
    "SW_SIGN.paint(['TRADING POST', 'MOCCASINS &middot; ICE', '22 MILES'], { arrow: true, worn: true })",
    "SW_SIGN.detour('DETOUR', ['ROAD WORK AHEAD', 'TAKE EXIT 131'])",
    "DS_SIGN.marquee(['REVIVAL THIS WEEK', 'ALL WELCOME', 'EVEN YOU', ['TRAVELERS ESPECIALLY', 'small']])",
    "DS_SIGN.cardboard(['MAPS', 'DIRECTIONS', 'LOCAL KNOWLEDGE'])",
    "DS_SIGN.white(['DO NOT PICK UP', 'HITCHHIKERS'])",
    "DS_SIGN.green('EAST 98', 'Mobile', 112)",
    "PC_SIGN.brown([['Cape Meares'], ['Cape Lookout'], ['Cape Kiwanda']], 'Three Capes Scenic Loop')",
    "PC_SIGN.card(['NEXT GAS<br>LINCOLN CITY 22 MI', 'NOTHING ON THE<br>BEACH ROADS'], 'WE ARE NOT KIDDING')",
    "PC_SIGN.chalk('WHALES', ['grays all summer', '1 hr &middot; next boat 11:30'], '$25 cash')",
    "PC_SIGN.book('Jake', 412)",
    "PC_SIGN.gantry()",
    "HL_SIGN.led('6:41', '&minus;22&deg;F')",
    "HL_SIGN.green([['Devils Lake']], 'WEST 2')",
    "HL_SIGN.closed('NO TRAVEL &middot; GROUND BLIZZARD')",
    "HL_SIGN.white(['GEOGRAPHICAL CENTER', 'OF NORTH AMERICA', 'RUGBY, N.D.'])",
    "HL_SIGN.brown(['BEAR PAW BATTLEFIELD', '16 MILES'])"
  ];
  if (node === 'gallery') await send('Emulation.setDeviceMetricsOverride', { width: 430, height: 2560, deviceScaleFactor: 2, mobile: true });
  const info = node === 'gallery' ? await evalJs(`(async () => {
    try { localStorage.clear(); } catch (e) {}
    document.documentElement.classList.add('app');
    showTravellers('southwest'); selectedArchetype = 'drifter'; startGame();
    await new Promise(r => setTimeout(r, 400));
    loadNode('sw_002'); await new Promise(r => setTimeout(r, 300)); try { skipAnimation(); } catch (e) {}
    document.body.dataset.time = ${JSON.stringify(route === 'night' ? 'night' : 'day')};
    const calls = ${JSON.stringify(GALLERY)};
    const st = document.getElementById('scene-text');
    st.innerHTML = calls.map(c => { let h = ''; try { h = eval(c); } catch (e) { h = '<p>' + c + ': ' + e.message + '</p>'; } return h; }).join('<div style="height:14px"></div>');
    document.getElementById('choices-section').style.display = 'none';
    try { handLetter(st); } catch (e) {}
    await new Promise(r => setTimeout(r, 600));
    return { signs: calls.length };
  })()`) : node === 'roads' ? await evalJs(`(async () => {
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
    Object.assign(state.flags = state.flags || {}, ${process.env.CAP_FLAGS || '{}'});
    Object.assign(state, ${process.env.CAP_STATE || '{}'});
    // "node>i": open node, take its choice i, and capture where that leads (shows the change).
    const [startNode, pick] = ${JSON.stringify(node)}.split('>');
    loadNode(startNode);
    await new Promise(r => setTimeout(r, 600));
    try { skipAnimation(); } catch (e) {}
    await new Promise(r => setTimeout(r, 800));
    if (pick != null) {
      state.animating = false;
      handleChoice(NODES[startNode].choices[Number(pick)]);
      await new Promise(r => setTimeout(r, 1500));
      try { skipAnimation(); } catch (e) {}
      await new Promise(r => setTimeout(r, 900));
    }
    if (pick == null) { try { updateStatsUI(); } catch (e) {} }
    // Where things are, in screenshot pixels (x3), so crops can be exact.
    const R = el => { if (!el) return null; const r = el.getBoundingClientRect(); return [Math.round(r.left * 3), Math.round(r.top * 3), Math.round(r.width * 3), Math.round(r.height * 3)]; };
    const paras = [...document.querySelectorAll('#scene-text > p, #scene-text > div')].filter(e => e.offsetHeight);
    return { node: state.currentNode, mile: state.currentMile, choices: document.querySelectorAll('#choices .choice-btn').length,
      rects: { header: R(document.getElementById('header')), stats: R(document.getElementById('stats-panel')), title: R(document.getElementById('scene-header')),
        choices: R(document.getElementById('choices')), signs: [...document.querySelectorAll('#scene-text .rs-wrap')].map(R),
        banner: R(document.querySelector('.victory-banner, .arrival-banner, #victory-banner')), lastPara: R(paras[paras.length - 1]) } };
  })()`);
  await wait(500);
  const shot = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, Buffer.from(shot.result.data, 'base64'));
  console.log(out, JSON.stringify(info));
  ws.close(); chrome.kill();
  try { fs.rmSync(profile, { recursive: true, force: true }); } catch (e) {}
})().catch(e => { console.error(e); chrome.kill(); process.exit(1); });
