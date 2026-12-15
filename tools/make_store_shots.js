// Builds the App Store screenshots from Ray's phone screenshots and store/screenshots/shots.json.
// Set 2 (2026-11-29, after Ray: "verbose, kinda mono-colored and the text is super small"):
// each shot is one idea. A short headline on a road-sign panel, then a crop of the one thing worth
// seeing, enlarged as far as the width allows. Every shot has its own colour from the game's sign
// palette. Rendered by headless Chrome at exactly 1290x2796. No device frame, no generated imagery.
//
//   node tools/make_store_shots.js
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const ROOT = path.join(__dirname, '..');
const DIR = path.join(ROOT, 'store', 'screenshots');
const OUT = path.join(DIR, 'out');
const WORK = path.join(DIR, '.work');
const W = 1290, H = 2796;
const SIDE = 70;                 // margin left and right
const MAXW = W - SIDE * 2;       // widest a crop or the sign can be
const GAP = 44;                  // between crops

const CHROME = [
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'
].find(p => fs.existsSync(p));
if (!CHROME) throw new Error('No Chrome or Edge found');

const url = p => 'file:///' + p.replace(/\\/g, '/');
const font = w => url(path.join(ROOT, 'node_modules/@fontsource/overpass/files', `overpass-latin-${w}-normal.woff2`));
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');

fs.mkdirSync(OUT, { recursive: true });
fs.mkdirSync(WORK, { recursive: true });
for (const f of fs.readdirSync(OUT)) if (f.endsWith('.png')) fs.unlinkSync(path.join(OUT, f));
// Set 3 (2026-12-14) adds bgImage (a file in store/screenshots/bg) and box ([x, y, w, h]: where the
// crops go, e.g. the glass panels in Ray's backgrounds). Without them a shot lays out as set 2.
// An optional argument names another config: node tools/make_store_shots.js store/screenshots/shots-v2.json
const CONFIG = process.argv[2] ? path.resolve(process.argv[2]) : path.join(DIR, 'shots.json');
const { shots } = JSON.parse(fs.readFileSync(CONFIG, 'utf8'));

shots.forEach((s, i) => {
  // The crops share the space under the sign. Scale them all by one factor, no wider than MAXW,
  // and no taller together than what is left.
  const [bx, by, bw, bh] = s.box || [SIDE, 900, MAXW, H - 900 - 120];
  const top = by, room = bh;
  const widest = Math.max(...s.crops.map(c => c.w));
  const tall = s.crops.reduce((a, c) => a + c.h, 0) + GAP * (s.crops.length - 1);
  const k = Math.min(bw / widest, (room - GAP * (s.crops.length - 1)) / (tall - GAP * (s.crops.length - 1)), 1.6);
  const used = s.crops.reduce((a, c) => a + c.h * k, 0) + GAP * (s.crops.length - 1);
  const y0 = top + Math.max(0, (room - used) / 2);

  let y = y0;
  const crops = s.crops.map(c => {
    const w = Math.round(c.w * k), h = Math.round(c.h * k);
    const x = Math.round(bx + (bw - w) / 2);
    const html = `<div class="crop" style="left:${x}px;top:${Math.round(y)}px;width:${w}px;height:${h}px">
      <img src="${url(path.join(DIR, 'source', c.source))}" style="left:${-Math.round(c.x * k)}px;top:${-Math.round(c.y * k)}px;width:${Math.round(1290 * k)}px"></div>`;
    y += h + GAP;
    return html;
  }).join('');

  const html = `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face { font-family: Overpass; font-weight: 800; src: url('${font(800)}'); }
* { margin: 0; padding: 0; box-sizing: border-box; }
html, body { width: ${W}px; height: ${H}px; overflow: hidden; }
body { background: ${s.bg || '#111'}${s.bgImage ? ` url('${url(path.join(DIR, 'bg', s.bgImage))}') center / cover no-repeat` : ''}; font-family: Overpass, sans-serif; position: relative; }
.sign { position: absolute; left: ${SIDE}px; right: ${SIDE}px; top: ${s.bgImage ? 150 : 170}px; height: ${s.bgImage ? 500 : 640}px; background: ${s.panel};
  border-radius: 44px; padding: 14px; box-shadow: ${s.glow ? '0 0 90px rgba(255,255,255,0.22)' : s.bgImage ? '0 24px 70px rgba(0,0,0,0.55)' : '0 24px 60px rgba(0,0,0,0.28)'}; }
.sign > div { height: 100%; border: 8px solid ${s.rim}; border-radius: 32px; display: flex; align-items: center;
  padding: 0 64px; color: ${s.ink}; font-weight: 800; font-size: ${s.bgImage ? 112 : 124}px; line-height: 1.04; letter-spacing: -0.015em; text-wrap: balance; }
.crop { position: absolute; overflow: hidden; border-radius: 30px; border: 7px solid ${s.frame || '#ffffff'};
  box-shadow: ${s.glow ? '0 0 70px rgba(255,255,255,0.10)' : s.bgImage ? '0 30px 90px rgba(0,0,0,0.6)' : '0 26px 70px rgba(0,0,0,0.32)'}; background: #f2f2f2; }
.crop img { position: absolute; display: block; margin: -7px 0 0 -7px; }
</style></head><body>
<div class="sign"><div>${esc(s.headline)}</div></div>
${crops}
</body></html>`;
  const page = path.join(WORK, `shot-${i + 1}.html`);
  fs.writeFileSync(page, html);
  const png = path.join(OUT, `${String(i + 1).padStart(2, '0')}.png`);
  execFileSync(CHROME, ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--force-device-scale-factor=1',
    `--window-size=${W},${H}`, '--allow-file-access-from-files', '--virtual-time-budget=3000',
    `--screenshot=${png}`, url(page)], { stdio: 'ignore' });
  console.log('  ' + path.relative(ROOT, png) + '  scale ' + k.toFixed(2));
});

// A contact sheet, so the set can be judged side by side the way the store shows it.
try {
  const { execSync } = require('child_process');
  execSync(`python -c "from PIL import Image;import glob;ps=sorted(glob.glob(r'${OUT}/*.png'));ims=[Image.open(p).convert('RGB').resize((430,932)) for p in ps];s=Image.new('RGB',(450*len(ims)+20,972),(225,225,225));[s.paste(im,(20+i*450,20)) for i,im in enumerate(ims)];s.save(r'${path.join(DIR, 'contact-sheet.png')}')"`);
} catch (e) { console.log('  (no contact sheet: ' + e.message.split('\n')[0] + ')'); }
