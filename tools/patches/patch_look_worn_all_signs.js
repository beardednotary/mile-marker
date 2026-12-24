// ?look=worn, part 2 (Ray, 2026-12-23: the trading post "looks soooo much cooler. creepy almost."):
// the same pass on every other kind of sign the four roads draw. Still only with ?look=worn.
// No bolts anywhere (Ray). Handwriting fonts stay on the index card and the guest book, where
// different hands are the point; the painted and lettered boards get brushed block capitals.
const apply = require('./_apply.js');

const NOISE = (alpha, size = 160, freq = 0.8, rgb = '0 0 0') => {
  const [r, g, b] = rgb.split(' ');
  return `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='${size}' height='${size}'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='${freq}' numOctaves='3' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 ${r} 0 0 0 0 ${g} 0 0 0 0 ${b} 0 0 0 ${alpha} 0'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>")`;
};
const GRIME = 'linear-gradient(180deg, rgba(255,255,255,0.06) 0%, rgba(0,0,0,0) 30%, rgba(0,0,0,0) 70%, rgba(40,28,12,0.22) 100%)';
const FADE = 'radial-gradient(120% 90% at 85% 10%, rgba(255,255,255,0.10), transparent 60%)';
const SHEEN = 'linear-gradient(112deg, transparent 38%, rgba(255,255,255,0.14) 47%, rgba(255,255,255,0.03) 55%, transparent 62%)';

const CSS = `
/* road signs: printed, so the lettering stays crisp; the sheet gets grain, grime and fade */
html.look-worn .rs-wrap .sign { background-image: ${FADE}, ${GRIME}, ${NOISE(0.3, 140, 0.75)};
  box-shadow: 0 8px 16px -6px rgba(0,0,0,0.45), inset 0 0 14px rgba(30,20,8,0.22); }
html.look-worn .rs-wrap .rs-white { background-image: ${FADE}, ${GRIME}, ${NOISE(0.22, 140, 0.75)}, radial-gradient(80% 60% at 15% 95%, rgba(120,90,40,0.12), transparent 70%); }
html.look-worn .rs-wrap .rs-brown { background-image: radial-gradient(140% 100% at 90% 0%, rgba(255,230,190,0.16), transparent 55%), ${GRIME}, ${NOISE(0.32, 140, 0.75)}; }
html.look-worn body[data-time="night"] .rs-wrap .sign { background-image: ${SHEEN}, ${GRIME}, ${NOISE(0.3, 140, 0.75)}; }
html.look-worn .rs-toll { background-image: ${GRIME}, ${NOISE(0.25, 120, 0.8)}; }
html.look-worn .rs-bar { background-image: ${NOISE(0.35, 120, 0.8)}, repeating-linear-gradient(90deg, #b5142c 0 26px, #ebe8e0 26px 52px); }
html.look-worn .rs-beam { background-image: ${NOISE(0.4, 120, 0.9)}; }

/* the detour board: orange paint, lettered by hand in block capitals */
html.look-worn .rs-detour { font-family: 'Overpass', sans-serif; font-weight: 900; text-transform: uppercase; border-color: #1b1610;
  background-image: ${FADE}, ${GRIME}, ${NOISE(0.35, 130, 0.9)}; box-shadow: 0 9px 16px -6px rgba(0,0,0,0.5), inset 0 0 16px rgba(60,20,0,0.3); }
html.look-worn .rs-detour .hand { filter: url(#mm-brush); }
html.look-worn .rs-detour .d1 { font-size: 30px; letter-spacing: 0.03em; }
html.look-worn .rs-detour .d2 { font-size: 14px; letter-spacing: 0.08em; margin-top: 6px; }

/* cardboard: torn, stained, marker that bled into it */
html.look-worn .rs-cardboard { font-family: 'Overpass', sans-serif; font-weight: 900; text-transform: uppercase; color: #15120d;
  clip-path: polygon(0% 3%, 7% 0%, 18% 2%, 31% 0%, 52% 1.5%, 70% 0%, 88% 2.5%, 100% 0.5%, 99% 22%, 100% 47%, 98.5% 71%, 100% 97%, 84% 100%, 63% 98%, 41% 100%, 22% 98.5%, 6% 100%, 0% 96%, 1.5% 70%, 0% 44%, 1% 21%);
  background:
    radial-gradient(38% 30% at 78% 72%, rgba(90,60,25,0.30), rgba(90,60,25,0.12) 60%, transparent 72%),
    radial-gradient(30% 24% at 18% 20%, rgba(255,240,210,0.18), transparent 70%),
    ${NOISE(0.3, 120, 1.0)},
    repeating-linear-gradient(90deg, rgba(0,0,0,0.07) 0 2px, rgba(255,255,255,0.05) 2px 5px), #b58e58; }
html.look-worn .rs-cardboard > .hand { filter: url(#mm-ink); font-size: 18px; letter-spacing: 0.04em; line-height: 1.25; }

/* the church board: weathered panel, every plastic letter a little crooked (lookWorn() splits them) */
html.look-worn .rs-marquee { border-color: #34312c; background-image: ${GRIME}, ${NOISE(0.22, 140, 0.8)};
  box-shadow: 0 9px 16px -6px rgba(0,0,0,0.45), inset 0 0 0 1px rgba(255,255,255,0.4), inset 0 0 16px rgba(60,50,30,0.25); }
html.look-worn .mq-row .mq-l { display: inline-block; }

/* index card behind glass, the guest book: paper grain, and ink that sinks in a little */
html.look-worn .rs-card { background-image: ${NOISE(0.16, 120, 0.9)}, radial-gradient(70% 50% at 80% 90%, rgba(150,120,60,0.12), transparent 70%); }
html.look-worn .rs-card .m1, html.look-worn .rs-card .m2 { filter: url(#mm-ink); }
html.look-worn .rs-book { background-image: ${NOISE(0.18, 140, 0.9)}, radial-gradient(28% 22% at 86% 18%, rgba(120,80,30,0.16), rgba(120,80,30,0.05) 70%, transparent 74%), linear-gradient(90deg, rgba(0,0,0,0.08), transparent 8%); }
html.look-worn .rs-book .br > * { filter: url(#mm-ink); }

/* chalkboard: dust, and the ghost of what was written there before */
html.look-worn .rs-chalk { border-color: #6c4e33;
  background-image: radial-gradient(60% 35% at 40% 55%, rgba(240,238,228,0.07), transparent 70%), radial-gradient(40% 20% at 70% 25%, rgba(240,238,228,0.06), transparent 70%), ${NOISE(0.45, 140, 0.7, '0.94 0.93 0.89')}; }
html.look-worn .rs-chalk .hand { filter: url(#mm-chalk); }

/* the LED clock: you can see the dots, and they glow */
html.look-worn .rs-led { position: relative; text-shadow: 0 0 6px rgba(255,176,0,0.55), 0 0 14px rgba(255,140,0,0.25); }
html.look-worn .rs-led::after { content: ''; position: absolute; inset: 0; border-radius: 4px; pointer-events: none;
  background: repeating-linear-gradient(0deg, rgba(0,0,0,0.38) 0 1px, transparent 1px 3px), repeating-linear-gradient(90deg, rgba(0,0,0,0.3) 0 1px, transparent 1px 3px); }
`;

apply('mile-marker-v2.html', [
  { name: 'worn look, every other sign',
    from: `html.look-worn body[data-time="night"] .rs-paint::after { filter: brightness(0.6); }`,
    to: `html.look-worn body[data-time="night"] .rs-paint::after { filter: brightness(0.6); }${CSS}` },
  { name: 'ink and chalk filters',
    from: `'<filter id="mm-flake" x="-4%" y="-10%" width="108%" height="120%">`,
    to: `'<filter id="mm-ink" x="-4%" y="-10%" width="108%" height="120%"><feTurbulence type="fractalNoise" baseFrequency="1.1" numOctaves="2" seed="5" result="n"/>' +
    '<feDisplacementMap in="SourceGraphic" in2="n" scale="1.3" xChannelSelector="R" yChannelSelector="G" result="d"/><feGaussianBlur in="d" stdDeviation="0.25"/></filter>' +
    '<filter id="mm-chalk" x="-4%" y="-10%" width="108%" height="120%"><feTurbulence type="fractalNoise" baseFrequency="1.6" numOctaves="2" seed="8" result="n"/>' +
    '<feDisplacementMap in="SourceGraphic" in2="n" scale="2" xChannelSelector="R" yChannelSelector="G" result="d"/>' +
    '<feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  -2.4 0 0 0 2.15" result="m"/><feComposite in="d" in2="m" operator="in"/></filter>' +
    '<filter id="mm-flake" x="-4%" y="-10%" width="108%" height="120%">` },
  { name: 'church board letters each a little crooked',
    from: `  const put = () => { if (!document.getElementById('mm-brush')) document.body.insertAdjacentHTML('afterbegin', defs); };
  if (document.body) put(); else document.addEventListener('DOMContentLoaded', put);`,
    to: `  const put = () => { if (!document.getElementById('mm-brush')) document.body.insertAdjacentHTML('afterbegin', defs); };
  if (document.body) put(); else document.addEventListener('DOMContentLoaded', put);
  // Changeable-letter boards: split each row into its letters, each one slightly off true.
  // Seeded by the text, so the same board looks the same every time.
  const tiles = root => (root.querySelectorAll ? root.querySelectorAll('.mq-row') : []).forEach(row => {
    if (row.dataset.tiled) return; row.dataset.tiled = '1';
    const host = row.querySelector('.far') || row, text = host.textContent;
    let h = [...text].reduce((a, c) => (Math.imul(a, 31) + c.charCodeAt(0)) >>> 0, 11);
    const rnd = () => { h = (Math.imul(h, 1103515245) + 12345) >>> 0; return (h >>> 8) / 16777216; };
    host.innerHTML = [...text].map(c => c === ' ' ? ' ' :
      '<span class="mq-l" style="transform: translateY(' + ((rnd() - 0.5) * 2.4).toFixed(1) + 'px) rotate(' + ((rnd() - 0.5) * 4).toFixed(1) + 'deg)">' + c.replace(/&/g, '&amp;').replace(/</g, '&lt;') + '</span>').join('');
  });
  const watch = () => {
    tiles(document);
    new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(n => { if (n.nodeType === 1) tiles(n.matches && n.matches('.mq-row') ? n.parentNode : n); }))).observe(document.body, { childList: true, subtree: true });
  };
  if (document.body) watch(); else document.addEventListener('DOMContentLoaded', watch);` }
]);
