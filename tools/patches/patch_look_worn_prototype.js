// Prototype (Ray, 2026-12-23): the signs and UI "look very generated". A weathering pass, ONLY
// when the page is opened with ?look=worn, so the shipped game is unchanged until Ray picks it.
// What it tries, on the hand-painted roadside board first (the trading post, Route 1 mile 510):
//   - a wood board with plank seams, grain and uneven sun-fade, tilted, on two posts
//   - sign-painter's block capitals with brushed, uneven edges, instead of a stock marker font
//   - the worn copy loses its paint in flakes, not a smooth fade
//   - at night the board is lit from below-left, the way headlights would catch it
//   - the highway sign and the gauge panel get bolts, grain and (at night) a reflective sheen
//   - a faint film grain over the whole screen
const apply = require('./_apply.js');

const NOISE = (alpha, size = 160, freq = 0.8) =>
  `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='${size}' height='${size}'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='${freq}' numOctaves='3' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 ${alpha} 0'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>")`;
const GRAIN = (alpha, size = 220) =>
  `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='${size}' height='${size}'><filter id='g'><feTurbulence type='fractalNoise' baseFrequency='0.06 0.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 0.25 0 0 0 0 0.16 0 0 0 0 0.06 0 0 0 ${alpha} 0'/></filter><rect width='100%' height='100%' filter='url(%23g)'/></svg>")`;
const bolt = at => `radial-gradient(circle at ${at}, #e9e9e4 0 2.2px, #8a8a84 2.6px, rgba(0,0,0,0.35) 3.2px, transparent 3.8px)`;

const CSS = `
/* ── ?look=worn prototype ─────────────────────────────────────────────────────────────── */
html.look-worn #app::after { content: ''; position: fixed; inset: 0; pointer-events: none; z-index: 900;
  background-image: ${NOISE(0.5, 180, 0.9)}; opacity: 0.07; mix-blend-mode: multiply; }
html.look-worn body[data-time="night"] #app::after { mix-blend-mode: screen; opacity: 0.05; }

html.look-worn #header, html.look-worn #stats-panel {
  background-image: ${bolt('11px 11px')}, ${bolt('calc(100% - 11px) 11px')}, ${bolt('11px calc(100% - 11px)')}, ${bolt('calc(100% - 11px) calc(100% - 11px)')},
    ${NOISE(0.22, 140, 0.75)}, linear-gradient(180deg, rgba(255,255,255,0.07), rgba(0,0,0,0.1)); }
html.look-worn body[data-time="night"] #header, html.look-worn body[data-time="night"] #stats-panel {
  background-image: ${bolt('11px 11px')}, ${bolt('calc(100% - 11px) 11px')}, ${bolt('11px calc(100% - 11px)')}, ${bolt('calc(100% - 11px) calc(100% - 11px)')},
    linear-gradient(112deg, transparent 38%, rgba(255,255,255,0.13) 47%, rgba(255,255,255,0.03) 55%, transparent 62%), ${NOISE(0.22, 140, 0.75)}; }

html.look-worn .rs-wrap:has(.rs-paint) { padding-bottom: 30px; margin-top: 10px; }
html.look-worn .rs-paint { position: relative; border: none; border-radius: 3px 5px 2px 6px; max-width: 300px; padding: 14px 16px 12px;
  transform: rotate(-1.3deg); font-family: 'Overpass', sans-serif; font-weight: 900; text-transform: uppercase; color: #201a12;
  background:
    linear-gradient(180deg, transparent 32.6%, rgba(60,40,20,0.35) 33.1%, transparent 34%, transparent 65.8%, rgba(60,40,20,0.35) 66.3%, transparent 67.2%),
    ${GRAIN(0.55)},
    ${NOISE(0.28, 120, 1.1)},
    radial-gradient(130% 100% at 72% 18%, #efe3c2 0%, #dcc79b 55%, #b99d6c 100%);
  box-shadow: 0 1px 0 rgba(0,0,0,0.25), 0 10px 18px -6px rgba(0,0,0,0.55), inset 0 0 0 2px rgba(70,48,24,0.55), inset 0 0 18px rgba(80,55,25,0.35); }
html.look-worn .rs-paint::before, html.look-worn .rs-paint::after { content: ''; position: absolute; bottom: -30px; width: 11px; height: 32px; z-index: -1;
  background: linear-gradient(90deg, #4a3520, #7a5a36 45%, #3e2c1a); box-shadow: 0 2px 3px rgba(0,0,0,0.4); }
html.look-worn .rs-paint::before { left: 21%; transform: rotate(1deg); }
html.look-worn .rs-paint::after { right: 23%; transform: rotate(-1.5deg); }
html.look-worn .rs-paint .hand { filter: url(#mm-brush); }
html.look-worn .rs-paint .p1 { font-size: 25px; letter-spacing: 0.01em; color: #8c2416; line-height: 1; }
html.look-worn .rs-paint .p2 { font-size: 14px; letter-spacing: 0.12em; margin-top: 7px; }
html.look-worn .rs-paint .p3 { font-size: 22px; color: #8c2416; margin-top: 6px; }
html.look-worn .rs-paint .rs-arrow { filter: url(#mm-brush); transform: rotate(1.5deg); fill: #201a12; margin-top: 9px; }
html.look-worn .rs-paint.worn { transform: rotate(0.9deg); }
html.look-worn .rs-paint.worn > * { -webkit-mask-image: none; mask-image: none; filter: url(#mm-flake); }
/* headlights: lit from below-left, the top falls off into the dark */
html.look-worn body[data-time="night"] .rs-paint { box-shadow: 0 10px 24px -6px rgba(0,0,0,0.8), inset 0 0 0 2px rgba(70,48,24,0.6), inset 0 0 26px rgba(40,25,10,0.55); }
html.look-worn body[data-time="night"] .rs-paint > :first-child::before { content: none; }
html.look-worn body[data-time="night"] .rs-wrap:has(.rs-paint) { background: radial-gradient(60% 75% at 30% 100%, rgba(255,205,130,0.22), transparent 70%); }
html.look-worn body[data-time="night"] .rs-paint { filter: brightness(0.92) contrast(1.05); }
html.look-worn body[data-time="night"] .rs-paint::after { filter: brightness(0.6); }
`;

const BOOT = `
// ?look=worn: the weathering prototype (see the CSS block of the same name). Off unless asked for.
(function lookWorn() {
  if (typeof location === 'undefined' || typeof document === 'undefined' || !/[?&]look=worn\\b/.test(location.search || '')) return;
  document.documentElement.classList.add('look-worn');
  const defs = '<svg width="0" height="0" style="position:absolute" aria-hidden="true">' +
    '<filter id="mm-brush" x="-4%" y="-10%" width="108%" height="120%"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed="4" result="n"/>' +
    '<feDisplacementMap in="SourceGraphic" in2="n" scale="2.4" xChannelSelector="R" yChannelSelector="G" result="d"/>' +
    '<feTurbulence type="fractalNoise" baseFrequency="2.2" numOctaves="1" seed="9" result="s"/><feColorMatrix in="s" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -1.6 1.75" result="sm"/>' +
    '<feComposite in="d" in2="sm" operator="in"/></filter>' +
    '<filter id="mm-flake" x="-4%" y="-10%" width="108%" height="120%"><feTurbulence type="fractalNoise" baseFrequency="0.05 0.12" numOctaves="3" seed="11" result="n"/>' +
    '<feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  -4.2 0 0 0 2.55" result="m"/>' +
    '<feDisplacementMap in="SourceGraphic" in2="n" scale="2.4" xChannelSelector="R" yChannelSelector="G" result="d"/>' +
    '<feComposite in="d" in2="m" operator="in"/></filter></svg>';
  const put = () => { if (!document.getElementById('mm-brush')) document.body.insertAdjacentHTML('afterbegin', defs); };
  if (document.body) put(); else document.addEventListener('DOMContentLoaded', put);
})();`;

apply('mile-marker-v2.html', [
  { name: 'worn look CSS',
    from: `.rs-paint .rs-arrow { display: block; margin: 7px auto 1px; width: 46px; height: 22px; fill: #1d1b17; }`,
    to: `.rs-paint .rs-arrow { display: block; margin: 7px auto 1px; width: 46px; height: 22px; fill: #1d1b17; }${CSS}` },
  { name: 'worn look switch',
    from: `function nativeBridge() { return (typeof window !== 'undefined' && window.MMNative) || null; }`,
    to: `function nativeBridge() { return (typeof window !== 'undefined' && window.MMNative) || null; }${BOOT}` }
]);
