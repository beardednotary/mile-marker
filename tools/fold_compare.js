// ?flow=fold must change how many screens you see, never what happens to you.
// Plays the same seeded runs in a real browser with and without the fold, making the same
// decisions, and compares node + stats + flags at every real decision.
// Fold is the default now: side A is ?flow=old, side B the default.
// Needs the game served on 127.0.0.1:8791. Usage: node tools/fold_compare.js [runs]
const { spawn } = require('child_process'), fs = require('fs'), path = require('path');
const RUNS = Number(process.argv[2]) || 12;
const CHROME = ['C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find(p => fs.existsSync(p));
const PORT = 9533 + Math.floor(Math.random() * 200);
const profile = fs.mkdtempSync(path.join(require('os').tmpdir(), 'mmfold-'));
const chrome = spawn(CHROME, ['--headless=new', `--remote-debugging-port=${PORT}`, `--user-data-dir=${profile}`, 'about:blank'], { stdio: 'ignore' });
const wait = ms => new Promise(r => setTimeout(r, ms));

const DRIVER = (route, arch, seed) => `(async () => {
  const mul = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  try { localStorage.clear(); } catch (e) {}
  showTravellers(${JSON.stringify(route)}); selectedArchetype = ${JSON.stringify(arch)}; startGame();
  await new Promise(r => setTimeout(r, 300));
  // No timers: the radio ticker and the reveals draw random numbers on their own schedule.
  window.setTimeout = () => 0; window.setInterval = () => 0; window.requestAnimationFrame = () => 0;
  Math.random = mul(${seed});
  state.seed = ${seed} * 2654435761 >>> 0;   // prices and burn for the run come from this, set before we seeded
  const pick = mul(${seed} * 7 + 3);
  state.paid = true;
  showOutcomeThen = (t, next) => { cont++; loadNode(next); };          // the Continue, taken at once
  const vis = () => (NODES[state.currentNode].choices || []).filter(c => !c.showIf || c.showIf(state));
  const pass = (id, n) => { if (n.isVictory || n.runEnd || /^(strand_|death_)/.test(id)) return null;
    const v = vis(); if (v.length !== 1) return null; const c = v[0];
    if (c.check || c.pump || c.action || c.strand || c.take || c.requires || c.addMiles || c.outcome || !c.next) return null;
    if (resolveSlot(c.next) === id || isChoiceLocked(c)) return null; return c; };
  const trace = []; let taps = 0, cont = 0;
  for (let step = 0; step < 400 && trace.length < 120; step++) {
    const id = state.currentNode, n = NODES[id];
    if (!n || n.isVictory || n.runEnd || id === 'strand_end') { trace.push('END ' + id); break; }
    const p = pass(id, n);
    state.animating = false;
    if (p) { taps++; handleChoice(p); continue; }                 // only happens without the fold
    const v = vis().filter(c => !isChoiceLocked(c));
    if (!v.length) { trace.push('STUCK ' + id); break; }
    trace.push(id + ' ' + JSON.stringify(state.stats) + ' road' + (state.road || 0) + ' ' + Object.keys(state.flags || {}).filter(k => state.flags[k]).sort().join(','));
    handleChoice(v[Math.floor(pick() * v.length)]);
  }
  return { trace, taps, cont };
})()`;

(async () => {
  let target;
  for (let i = 0; i < 50 && !target; i++) { try { target = (await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json()).find(t => t.type === 'page'); } catch (e) {} if (!target) await wait(200); }
  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise(r => ws.addEventListener('open', r));
  let id = 0; const pending = {};
  ws.addEventListener('message', m => { const d = JSON.parse(m.data); if (d.id && pending[d.id]) { pending[d.id](d); delete pending[d.id]; } });
  const send = (method, params = {}) => new Promise(r => { const i = ++id; pending[i] = r; ws.send(JSON.stringify({ id: i, method, params })); });
  const evalJs = async e => { const r = await send('Runtime.evaluate', { expression: e, awaitPromise: true, returnByValue: true }); if (r.result.exceptionDetails) throw new Error(JSON.stringify(r.result.exceptionDetails).slice(0, 400)); return r.result.result.value; };
  await send('Page.enable');
  const play = async (q, route, arch, seed) => {
    await send('Page.navigate', { url: `http://127.0.0.1:8791/mile-marker-v2.html?t=${Date.now()}${q}` }); await wait(1500);
    return evalJs(DRIVER(route, arch, seed));
  };
  const per = {}; let contA = 0; let bad = 0, n = 0, tapsA = 0, tapsB = 0, decs = 0;
  for (const route of ['southwest', 'south', 'coast', 'hiline']) for (const arch of ['drifter', 'planner', 'broke']) for (let s = 1; s <= RUNS; s++) {
    const ra = await play('&flow=old', route, arch, s), rb = await play(process.env.B_Q === undefined ? '' : process.env.B_Q, route, arch, s); n++;
    const a = ra.trace, b = rb.trace; tapsA += ra.taps; contA += ra.cont; (per[route] = per[route] || [0,0]); per[route][0] += a.length; per[route][1] += ra.taps + ra.cont; tapsB += rb.taps; decs += a.length;
    const i = a.findIndex((x, k) => x !== b[k]);
    if (i >= 0 || a.length !== b.length) { bad++; console.log('DIFF', route, arch, s, 'at decision', i, '\n  now :', a[i], '\n  fold:', b[i]); }
  }
  console.log(n - bad + ' of ' + n + ' runs identical. Decisions: ' + decs + '. One-button screens tapped: ' + tapsA + ' without the fold, ' + tapsB + ' with it (the beats). Continue after a result: ' + contA + ' without, 0 with.'); for (const r in per) console.log('  ' + r + ': ' + per[r][0] + ' decisions, ' + per[r][1] + ' taps that decided nothing (' + Math.round(100 * per[r][1] / (per[r][0] + per[r][1])) + '% of all taps)');
  ws.close(); chrome.kill(); process.exit(bad ? 1 : 0);
})();
