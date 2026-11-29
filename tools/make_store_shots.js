// Builds the App Store screenshots from Ray's phone screenshots and the captions in
// store/screenshots/shots.json. Each one is a page (road-sign green, caption in the game's own
// Overpass, the real screen below it with the status bar cropped off) rendered by headless Chrome
// at exactly 1290x2796. No device frame, no generated imagery.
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
const CROP_TOP = 170;          // the phone's status bar (clock, battery) is above this line

const CHROME = [
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'
].find(p => fs.existsSync(p));
if (!CHROME) throw new Error('No Chrome or Edge found');

const font = w => 'file:///' + path.join(ROOT, 'node_modules/@fontsource/overpass/files', `overpass-latin-${w}-normal.woff2`).replace(/\\/g, '/');
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');

fs.mkdirSync(OUT, { recursive: true });
fs.mkdirSync(WORK, { recursive: true });
const { shots } = JSON.parse(fs.readFileSync(path.join(DIR, 'shots.json'), 'utf8'));

shots.forEach((shot, i) => {
  const src = 'file:///' + path.join(DIR, 'source', shot.source).replace(/\\/g, '/');
  const html = `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face { font-family: Overpass; font-weight: 800; src: url('${font(800)}'); }
* { margin: 0; padding: 0; box-sizing: border-box; }
html, body { width: ${W}px; height: ${H}px; overflow: hidden; }
body { background: #006747; font-family: Overpass, sans-serif; position: relative; }
.cap { position: absolute; left: 96px; right: 96px; top: 150px; height: 420px; display: flex; align-items: center;
  color: #fff; font-weight: 800; font-size: 88px; line-height: 1.12; letter-spacing: -0.01em; text-wrap: balance; }
.shot { position: absolute; left: 90px; width: 1110px; top: 640px; bottom: -40px; overflow: hidden;
  border: 8px solid #fff; border-radius: 48px; box-shadow: 0 0 0 3px rgba(0,0,0,0.18), 0 30px 80px rgba(0,0,0,0.25); background: #f2f2f2; }
.shot img { display: block; width: 100%; margin-top: -${Math.round(CROP_TOP * 1094 / W)}px; }
</style></head><body>
<div class="cap">${esc(shot.caption)}</div>
<div class="shot"><img src="${src}"></div>
</body></html>`;
  const page = path.join(WORK, `shot-${i + 1}.html`);
  fs.writeFileSync(page, html);
  const png = path.join(OUT, `${String(i + 1).padStart(2, '0')}-${path.parse(shot.source).name}.png`);
  execFileSync(CHROME, ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--force-device-scale-factor=1',
    `--window-size=${W},${H}`, '--allow-file-access-from-files', '--virtual-time-budget=3000',
    `--screenshot=${png}`, 'file:///' + page.replace(/\\/g, '/')], { stdio: 'ignore' });
  console.log('  ' + path.relative(ROOT, png));
});
