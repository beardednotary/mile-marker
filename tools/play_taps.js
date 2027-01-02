// Plays Route 1 in headless Chrome with real taps on the choice buttons, to the paywall.
// Records every screen's text and flags: leftover %% tokens, a paragraph shown twice on one
// screen, an empty screen, or a screen with no way forward.
//   node tools/play_taps.js <runs> <query> <transcript.txt> [shot-dir]
// ROUTE=south|coast|hiline picks the road (default southwest); PAID=1 plays past the paywall.
const fs = require('fs'), path = require('path'), os = require('os');
const { spawn } = require('child_process');
const [runs = '20', query = 'setup=short', outTxt = 'play.txt', shotDir = ''] = process.argv.slice(2);
const CHROME = ['C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find(p => fs.existsSync(p));
const PORT = 9533 + Math.floor(Math.random() * 200);
const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'mmplay-'));
const chrome = spawn(CHROME, ['--headless=new', `--remote-debugging-port=${PORT}`, `--user-data-dir=${profile}`, '--disable-gpu', 'about:blank'], { stdio: 'ignore' });
const wait = ms => new Promise(r => setTimeout(r, ms));

(async () => {
  let target;
  for (let i = 0; i < 50 && !target; i++) { try { target = (await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json()).find(t => t.type === 'page'); } catch (e) {} if (!target) await wait(200); }
  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise(r => ws.addEventListener('open', r));
  let id = 0; const pending = {}; const errors = [];
  ws.addEventListener('message', m => { const d = JSON.parse(m.data);
    if (d.method === 'Runtime.exceptionThrown') errors.push(JSON.stringify(d.params.exceptionDetails).slice(0, 400));
    if (d.id && pending[d.id]) { pending[d.id](d); delete pending[d.id]; } });
  const send = (method, params = {}) => new Promise(r => { const i = ++id; pending[i] = r; ws.send(JSON.stringify({ id: i, method, params })); });
  const ev = async expr => { const r = await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true }); if (r.result && r.result.exceptionDetails) throw new Error(JSON.stringify(r.result.exceptionDetails).slice(0, 500)); return r.result && r.result.result && r.result.result.value; };
  await send('Runtime.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: 430, height: 932, deviceScaleFactor: 2, mobile: true });
  await send('Page.enable');

  const archs = ['drifter', 'planner', 'broke'];
  const out = [], problems = [];
  let shots = 0;
  for (let run = 0; run < Number(runs); run++) {
    const arch = archs[run % 3];
    await send('Page.navigate', { url: `http://127.0.0.1:8791/mile-marker-v2.html?play=${Date.now()}&${query}` });
    await wait(1500);
    await ev(`(async () => { try { localStorage.clear(); } catch (e) {} showTravellers(${JSON.stringify(process.env.ROUTE || 'southwest')}); selectedArchetype = ${JSON.stringify(arch)}; startGame(); ${process.env.PAID ? 'state.paid = true;' : ''} await new Promise(r => setTimeout(r, 500)); return 1; })()`);
    out.push(`\n======== run ${run + 1} (${arch}) ========`);
    for (let step = 0; step < 150; step++) {
      // Skip the typing-in, then wait for the buttons.
      const scr = await ev(`(async () => {
        for (let i = 0; i < 40; i++) {
          try { skipAnimation(); } catch (e) {}
          if (document.getElementById('paywall-screen') || document.getElementById('victory-screen')) break;
          if (document.querySelectorAll('#choices .choice-btn').length && !state.animating) break;
          await new Promise(r => setTimeout(r, 150));
        }
        const end = document.getElementById('paywall-screen') ? 'PAYWALL' : document.getElementById('victory-screen') ? 'VICTORY' : (state.currentNode === 'strand_end' ? 'STRAND_END' : '');
        const paras = [...document.querySelectorAll('#scene-text .scene-paragraph')].map(p => (p.dataset.lead ? '  | ' : '') + (p.classList.contains('fold-rule') ? '---' : p.classList.contains('radio') ? '[radio] ' + p.textContent : p.innerText.replace(/\\s+/g, ' ').trim()));
        const btns = [...document.querySelectorAll('#choices .choice-btn')].map(b => ({ t: b.innerText.replace(/\\s+/g, ' ').trim(), locked: b.classList.contains('locked') }));
        return { node: state.currentNode, mile: state.currentMile, end, paras, btns, html: document.getElementById('scene-text').innerHTML.indexOf('%%') >= 0 };
      })()`);
      out.push(`\n-- ${scr.node} (mile ${scr.mile}) ${scr.end}`);
      scr.paras.forEach(p => out.push(p));
      scr.btns.forEach((b, i) => out.push(`   [${i}] ${b.locked ? '(locked) ' : ''}${b.t}`));
      if (scr.end) break;
      if (scr.html) problems.push(`run ${run + 1} ${scr.node}: leftover %% token`);
      const body = scr.paras.filter(p => p !== '---' && p.trim() && !p.startsWith('[radio]')).map(p => p.replace(/^ {2}\| /, ''));
      const dup = body.filter((p, i) => body.indexOf(p) !== i);
      if (dup.length) problems.push(`run ${run + 1} ${scr.node}: shown twice: ${dup[0].slice(0, 80)}`);
      if (!body.length) problems.push(`run ${run + 1} ${scr.node}: empty screen`);
      const open = scr.btns.map((b, i) => (b.locked ? -1 : i)).filter(i => i >= 0);
      if (!open.length) { problems.push(`run ${run + 1} ${scr.node}: no open choice`); break; }
      if (shotDir && shots < 40 && /^sw_/.test(scr.node)) {
        const shot = await send('Page.captureScreenshot', { format: 'png' });
        fs.mkdirSync(shotDir, { recursive: true });
        fs.writeFileSync(path.join(shotDir, `r${run + 1}-${String(step).padStart(2, '0')}-${scr.node}.png`), Buffer.from(shot.result.data, 'base64'));
        shots++;
      }
      const pick = open[Math.floor(Math.random() * open.length)];
      out.push(`   >> took [${pick}]`);
      await ev(`(() => { document.querySelectorAll('#choices .choice-btn')[${pick}].click(); return 1; })()`);
      await wait(250);
    }
  }
  fs.writeFileSync(outTxt, out.join('\n'));
  console.log('runs', runs, '| problems', problems.length, '| page errors', errors.length);
  problems.slice(0, 20).forEach(p => console.log('  ' + p));
  errors.slice(0, 5).forEach(e => console.log('  ERR ' + e));
  ws.close(); chrome.kill();
  process.exit(0);
})().catch(e => { console.error(e); chrome.kill(); process.exit(1); });
