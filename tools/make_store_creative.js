// App Store creative assets for Mile Marker: the product page header (21:9) and the search
// results card (3:2), to Apple's specs (developer.apple.com/help/app-store-connect/reference/
// app-information/creative-assets-specifications, read 2026-11-29):
//   header  3840 x 1646, art safe area 1646 x 661 at (1097, 493), PNG, no alpha
//   search  3840 x 2560, art safe area 2168 x 1030 at (836, 765), PNG
// Same look as the screenshots (tools/make_store_shots.js): asphalt, road-sign panels, crops of
// the real game. Everything outside the safe area is bleed. No generated imagery.
//
//   node tools/make_store_creative.js           -> store/creative/*.png
//   node tools/make_store_creative.js --debug   -> also outlines the safe areas
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const ROOT = path.join(__dirname, '..');
const SRC = path.join(ROOT, 'store', 'screenshots', 'source');
const OUT = path.join(ROOT, 'store', 'creative');
const WORK = path.join(OUT, '.work');
const DEBUG = process.argv.includes('--debug');
const CHROME = ['C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find(p => fs.existsSync(p));
const url = p => 'file:///' + p.replace(/\\/g, '/');
const font = w => url(path.join(ROOT, 'node_modules/@fontsource/overpass/files', `overpass-latin-${w}-normal.woff2`));
fs.mkdirSync(WORK, { recursive: true });

// A framed crop of a phone screenshot. (x, y, w, h) in source pixels; k = scale; at = left/top.
function crop(src, x, y, w, h, k, left, top, extra = '') {
  return `<div class="crop" style="left:${left}px;top:${top}px;width:${Math.round(w * k)}px;height:${Math.round(h * k)}px;${extra}">
    <img src="${url(path.join(SRC, src))}" style="left:${-Math.round(x * k)}px;top:${-Math.round(y * k)}px;width:${Math.round(1290 * k)}px"></div>`;
}

const BASE = `
@font-face { font-family: Overpass; font-weight: 800; src: url('${font(800)}'); }
@font-face { font-family: Overpass; font-weight: 600; src: url('${font(600)}'); }
* { margin: 0; padding: 0; box-sizing: border-box; }
body { background: #26282a; font-family: Overpass, sans-serif; position: relative; overflow: hidden; color: #fff; }
.lane { position: absolute; left: 0; right: 0; height: 22px;
  background: repeating-linear-gradient(90deg, #f7c600 0 220px, transparent 220px 400px); opacity: 0.9; }
.crop { position: absolute; overflow: hidden; border-radius: 34px; border: 9px solid #fff; background: #f2f2f2;
  box-shadow: 0 30px 90px rgba(0,0,0,0.45); }
.crop img { position: absolute; display: block; margin: -9px 0 0 -9px; }
.post { position: absolute; background: #006747; border-radius: 40px; padding: 16px; box-shadow: 0 30px 90px rgba(0,0,0,0.45); }
.post > div { height: 100%; border: 10px solid #fff; border-radius: 28px; display: flex; flex-direction: column;
  align-items: center; justify-content: center; font-weight: 800; line-height: 1; }
.safe { position: absolute; outline: 6px dashed #00ff66; z-index: 99; }
`;

const pages = {
  // Product page header: one idea. The mile post and the name in the middle; signs from the
  // game passing on both sides, cut off by the edges like signs going by a window.
  'mm-header-3840x1646': { w: 3840, h: 1646, safe: [1097, 493, 1646, 661], html: `
<div class="lane" style="top:1452px"></div>
${crop('IMG_8640.png', 205, 910, 880, 395, 1.05, -300, 150, 'transform:rotate(-2deg);border-color:#3a3a3a')}
${crop('IMG_8642.png', 270, 1430, 750, 330, 1.0, 230, 760, 'transform:rotate(2.5deg)')}
${crop('IMG_8641.png', 215, 1733, 860, 450, 0.95, 2980, 120, 'transform:rotate(2deg)')}
${crop('IMG_8645.png', 200, 1395, 890, 160, 1.2, 2860, 860, 'transform:rotate(-1.5deg)')}
<div class="post" style="left:1110px;top:520px;width:500px;height:600px"><div>
  <span style="font-size:96px;letter-spacing:0.08em">MILE</span><span style="font-size:330px;margin-top:10px">0</span></div></div>
<div style="position:absolute;left:1680px;top:548px;width:1060px">
  <div style="font-weight:800;font-size:205px;line-height:0.95;letter-spacing:-0.02em">Mile Marker</div>
  <div style="font-weight:600;font-size:66px;line-height:1.15;margin-top:30px;color:#e9e9e9">A text adventure on not quite enough gas.</div>
</div>` },

  // Search results: state the obvious, show the game. Headline left, the real screens right.
  'mm-search-3840x2560': { w: 3840, h: 2560, safe: [836, 765, 2168, 1030], html: `
<div class="lane" style="top:2150px"></div>
${crop('IMG_8640.png', 205, 910, 880, 395, 1.0, -260, 1640, 'transform:rotate(-3deg);border-color:#3a3a3a')}
${crop('IMG_8641.png', 215, 1733, 860, 450, 0.9, -180, 260, 'transform:rotate(2deg)')}
${crop('roads-13242.jpg', 43, 780, 1204, 1100, 0.9, 3150, 330, 'transform:rotate(2deg)')}
${crop('IMG_8646.png', 43, 795, 1204, 440, 0.9, 3000, 1760, 'transform:rotate(-2deg)')}
<div style="position:absolute;left:860px;top:800px;width:1140px">
  <div style="font-weight:800;font-size:64px;letter-spacing:0.14em;color:#f7c600">MILE MARKER</div>
  <div style="font-weight:800;font-size:178px;line-height:0.98;letter-spacing:-0.02em;margin-top:26px">A road-trip text adventure.</div>
  <div style="font-weight:600;font-size:72px;line-height:1.2;margin-top:40px;color:#e9e9e9">Four real highways. Not quite enough gas.</div>
</div>
${crop('IMG_8637.png', 43, 476, 1204, 254, 0.86, 2060, 520)}
${crop('IMG_8637.png', 43, 2010, 1204, 670, 0.86, 2060, 790)}
${crop('IMG_8642.png', 293, 1445, 705, 295, 0.95, 2150, 1440, 'transform:rotate(-2deg)')}
` }
};

for (const [name, p] of Object.entries(pages)) {
  const [sx, sy, sw, sh] = p.safe;
  const html = `<!doctype html><html><head><meta charset="utf-8"><style>${BASE}
html, body { width: ${p.w}px; height: ${p.h}px; }</style></head><body>${p.html}
${DEBUG ? `<div class="safe" style="left:${sx}px;top:${sy}px;width:${sw}px;height:${sh}px"></div>` : ''}</body></html>`;
  const page = path.join(WORK, name + '.html');
  fs.writeFileSync(page, html);
  const png = path.join(OUT, name + (DEBUG ? '-debug' : '') + '.png');
  execFileSync(CHROME, ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--force-device-scale-factor=1',
    `--window-size=${p.w},${p.h}`, '--allow-file-access-from-files', '--virtual-time-budget=3000',
    `--screenshot=${png}`, url(page)], { stdio: 'ignore' });
  console.log('  ' + path.relative(ROOT, png));
}
