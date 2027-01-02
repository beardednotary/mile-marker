// The DahVio Studios splash: a green guide sign at night, lit by headlights, before the roads screen.
// App only (html.app); ?studio=1 shows it in a browser, ?studio=0 skips it.
//   node tools/patches/patch_studio_splash.js
const apply = require('./_apply');

// The studio's lockup in the logo's own units (rooftop-runner: Splash.swift outline, DahVio-Wordmark.svg).
const MARK = 'M570 291H730Q823 291 866 351L760 593Q742 606 710 606H570Z M660 370H709C807 370 807 519 709 519H660Z M875 366L928 472L1010 291L1132 291L973 606L883 606L823 484Z';
const NAME = [
  [531, 'M0 641H23C63 641 63 695 23 695H0Z M10 650V686H23C48 686 48 650 23 650Z'],
  [591, 'M2 659Q10 653 21 653Q39 653 39 671V695H29V690C22 700 0 697 0 683Q0 670 18 670H29Q29 656 7 666Z M29 677H18C4 677 9 692 23 687Q29 685 29 680Z'],
  [642, 'M0 637H10V659C20 648 42 651 42 671V695H32V673C32 657 10 659 10 674V695H0Z'],
  [687, 'M0 641H12L30 682 48 641H59L35 695H24Z'],
  [749, 'M3 654H13V695H3Z M8 635C17 635 17 647 8 647C-1 647 -1 635 8 635Z'],
  [770, 'M23 653C53 653 53 696 23 696C-7 696 -7 653 23 653Z M23 662C6 662 6 687 23 687C40 687 40 662 23 662Z'],
  [843, 'M43 645L39 654C29 647 12 648 12 655C12 665 45 659 45 679C45 697 19 701 0 690L4 681C15 690 34 689 34 681C34 671 1 677 1 657C1 641 23 635 43 645Z'],
  [890, 'M7 644H17V654H29V662H17V680Q17 690 28 686L31 693Q7 702 7 681V662H0V654H7Z'],
  [927, 'M0 654H10V676C10 692 31 690 31 675V654H41V695H31V690C21 701 0 697 0 678Z'],
  [977, 'M34 637H44V695H34V690C22 702 0 695 0 675C0 655 21 647 34 659Z M22 662C6 662 6 687 22 687C39 687 39 662 22 662Z'],
  [1033, 'M3 654H13V695H3Z M8 635C17 635 17 647 8 647C-1 647 -1 635 8 635Z'],
  [1054, 'M23 653C53 653 53 696 23 696C-7 696 -7 653 23 653Z M23 662C6 662 6 687 23 687C40 687 40 662 23 662Z'],
  [1106, 'M36 656L32 664C24 659 11 660 11 665C11 672 37 666 37 683C37 697 15 700 0 692L4 684C13 690 26 689 26 684C26 677 1 683 1 666C1 653 20 650 36 656Z']
];
const NAME_JS = NAME.map(([x, d]) => `['${x}', '${d}']`).join(',\n    ');

apply('mile-marker-v2.html', [
{
  name: 'head: ?studio=1 hides the game before the first paint',
  from: '<title>Mile Marker</title>\n',
  to: `<title>Mile Marker</title>
<script>if (/[?&]studio=1\\b/.test(location.search)) document.documentElement.classList.add('studio');</script>
`
},
{
  name: 'css: the studio splash',
  from: '.sr { position: absolute; width: 1px; height: 1px;',
  to: `/* ── the studio splash (STUDIO in the script) ─────────────────────────────────────────────
   Night: a guide sign on two posts. Headlights sweep onto it from the left, hold, and leave to the
   right; then the ground goes to day (the game's own 0.9 s) and the roads screen comes up under it. */
html.studio body { --ground: #070707; }
html.studio #app { opacity: 0; }
html.studio-out #app { transition: opacity 0.8s ease 0.25s; }
#studio { position: fixed; inset: 0; z-index: 2000; -webkit-tap-highlight-color: transparent; transition: opacity 0.45s ease; }
#studio.ss-out { opacity: 0; }
#studio .ss-stage { position: absolute; left: 50%; top: 24%; width: min(78vw, 340px); aspect-ratio: 851 / 1104; transform: translateX(-50%) scale(0.955); transform-origin: 50% 24%; }
#studio .ss-layer { position: absolute; inset: 0; width: 100%; height: 100%; display: block; }
#studio .ss-dark { opacity: 0; }
#studio .ss-lit { -webkit-mask-image: linear-gradient(98deg, transparent 0%, transparent 19%, #000 30%, #000 70%, transparent 81%, transparent 100%); mask-image: linear-gradient(98deg, transparent 0%, transparent 19%, #000 30%, #000 70%, transparent 81%, transparent 100%);
  -webkit-mask-size: 500% 100%; mask-size: 500% 100%; -webkit-mask-repeat: no-repeat; mask-repeat: no-repeat; -webkit-mask-position: 100% 0; mask-position: 100% 0; }
#studio.ss-go .ss-stage { animation: ss-near 3.6s linear forwards; }
#studio.ss-go .ss-dark { animation: ss-dark 3.6s linear forwards; }
#studio.ss-go .ss-lit { animation: ss-beam 3.6s linear forwards; }
#studio.ss-still .ss-stage { transform: translateX(-50%); }
#studio.ss-still .ss-lit { -webkit-mask-image: none; mask-image: none; }
@keyframes ss-near { from { transform: translateX(-50%) scale(0.955); } to { transform: translateX(-50%) scale(1); } }
@keyframes ss-dark { 0%, 8% { opacity: 0; } 30%, 100% { opacity: 0.75; } }
@keyframes ss-beam {
  0%, 13% { -webkit-mask-position: 100% 0; mask-position: 100% 0; animation-timing-function: cubic-bezier(0.25, 0.55, 0.35, 1); }
  41%, 76% { -webkit-mask-position: 50% 0; mask-position: 50% 0; animation-timing-function: cubic-bezier(0.55, 0, 0.85, 0.45); }
  97%, 100% { -webkit-mask-position: 0% 0; mask-position: 0% 0; }
}
.sr { position: absolute; width: 1px; height: 1px;`
},
{
  name: 'js: STUDIO',
  from: '// In the app only #scene and #main-screen scroll. If anything moves the page or the shell, put it back.\n',
  to: `// The studio's splash, at every launch of the app: a DahVio Studios guide sign at night. boot() calls
// STUDIO.go() once the first screen is drawn (that is when the native splash lifts). A tap skips it.
// With Reduce Motion the sign is lit and still for 2.2 s. ?studio=1 shows it in a browser, ?studio=0 skips it.
const STUDIO = (function studio() {
  const off = { go() {} };
  if (typeof location === 'undefined' || typeof document === 'undefined' || !document.documentElement || typeof document.addEventListener !== 'function') return off;
  const q = location.search || '', root = document.documentElement;
  if (/[?&]studio=0\\b/.test(q) || !(root.classList.contains('app') || /[?&]studio=1\\b/.test(q))) { root.classList.remove('studio'); return off; }
  root.classList.add('studio');
  const MARK = '${MARK}';
  const NAME = [
    ${NAME_JS}
  ];
  // One sign, drawn twice: unlit (what you can just make out in the dark) and in the headlights.
  const sign = (id, c) => {
    const panel = 'x="432" y="206" width="811" height="582" rx="20"';
    const seams = [309, 412, 515, 618, 721].map(y => '<path d="M432 ' + y + 'H1243" stroke="rgba(0,0,0,0.34)" stroke-width="2.5"/><path d="M432 ' + (y + 2.5) + 'H1243" stroke="rgba(255,255,255,' + c.seamHi + ')" stroke-width="1.5"/>').join('');
    // U-channel steel: a flat face, a lit flange, a shadowed flange, the channel down the middle
    const post = x => '<rect x="' + x + '" y="760" width="38" height="560" fill="' + c.post[1] + '"/>' +
      '<rect x="' + x + '" y="760" width="5" height="560" fill="' + c.post[0] + '"/><rect x="' + (x + 33) + '" y="760" width="5" height="560" fill="' + c.post[2] + '"/>' +
      '<rect x="' + (x + 14) + '" y="760" width="10" height="560" fill="#000" opacity="0.2"/>';
    return '<svg class="ss-layer ss-' + id + '" viewBox="412 196 851 1104" aria-hidden="true"><defs>' +
      '<linearGradient id="' + id + 'fade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="0.75" stop-color="#000"/></linearGradient>' +
      '<mask id="' + id + 'pm" maskUnits="userSpaceOnUse" x="412" y="760" width="851" height="560"><rect x="412" y="760" width="851" height="560" fill="url(#' + id + 'fade)"/></mask>' +
      '<clipPath id="' + id + 'clip"><rect ' + panel + '/></clipPath>' +
      '<linearGradient id="' + id + 'shade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity="' + c.top + '"/><stop offset="0.55" stop-color="#000" stop-opacity="0"/><stop offset="0.8" stop-color="#2a1c0c" stop-opacity="0"/><stop offset="1" stop-color="#2a1c0c" stop-opacity="0.34"/></linearGradient>' +
      '<filter id="' + id + 'grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="3" seed="3" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0.4 0"/></filter>' +
      '<filter id="' + id + 'blot" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.004 0.007" numOctaves="2" seed="17"/><feColorMatrix values="0 0 0 0 0.06  0 0 0 0 0.05  0 0 0 0 0.03  1.3 0 0 0 -0.5"/></filter>' +
      '</defs>' +
      '<g mask="url(#' + id + 'pm)">' + post(571) + post(1070) + '</g>' +
      '<g transform="rotate(-0.6 838 497)">' +
      '<rect x="436" y="212" width="811" height="582" rx="20" fill="#000" opacity="0.5"/>' +
      '<rect ' + panel + ' fill="' + c.green + '"/>' +
      '<g clip-path="url(#' + id + 'clip)">' +
      '<rect x="448" y="222" width="779" height="550" rx="12" fill="none" stroke="' + c.legend + '" stroke-width="12"/>' +
      '<path d="' + MARK + '" fill="' + c.legend + '" fill-rule="evenodd"/>' +
      '<g fill="' + c.legend + '" fill-rule="evenodd">' + NAME.map(([x, d]) => '<path transform="translate(' + x + ' 0)" d="' + d + '"/>').join('') + '</g>' +
      seams +
      '<rect x="432" y="206" width="811" height="582" filter="url(#' + id + 'blot)" opacity="' + c.blot + '"/>' +
      '<rect x="432" y="206" width="811" height="582" filter="url(#' + id + 'grain)" opacity="' + c.grain + '"/>' +
      '<rect x="432" y="206" width="811" height="582" fill="url(#' + id + 'shade)"/>' +
      '</g>' +
      '<rect ' + panel + ' fill="none" stroke="rgba(0,0,0,0.55)" stroke-width="3"/>' +
      '</g></svg>';
  };
  const html = '<div id="studio" role="img" aria-label="DahVio Studios"><div class="ss-stage">' +
    sign('dark', { green: '#0a1511', legend: '#1d1e1b', post: ['#0b0c0c', '#080909', '#050606'], seamHi: 0, top: 0.3, blot: 0.3, grain: 0.6 }) +
    sign('lit', { green: '#0a6c46', legend: '#f4efe2', post: ['#4a4f52', '#2e3235', '#1b1e20'], seamHi: 0.06, top: 0.3, blot: 0.32, grain: 0.5 }) +
    '</div></div>';
  let el = null, started = false, over = false;
  const end = () => {
    if (over) return; over = true;
    root.classList.add('studio-out');
    root.classList.remove('studio');
    if (el) el.classList.add('ss-out');
    setTimeout(() => { if (el && el.parentNode) el.parentNode.removeChild(el); root.classList.remove('studio-out'); }, 1100);
  };
  const put = () => {
    if (el || over) return;
    document.body.insertAdjacentHTML('beforeend', html);
    el = document.getElementById('studio');
    el.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); end(); });
  };
  if (document.body) put(); else document.addEventListener('DOMContentLoaded', put);
  // If boot() never gets there, don't leave anyone on a black screen.
  setTimeout(() => { if (!started) end(); }, 9000);
  return {
    go() {
      if (started || over) return; started = true;
      put();
      const still = motionReduced();
      el.classList.add(still ? 'ss-still' : 'ss-go');
      setTimeout(end, still ? 2200 : 3650);
    }
  };
})();
// In the app only #scene and #main-screen scroll. If anything moves the page or the shell, put it back.
`
},
{
  name: 'boot: start the splash when the first screen is drawn',
  from: '  if (n && n.ready) { try { n.ready(); } catch (e) {} }\n}',
  to: '  if (n && n.ready) { try { n.ready(); } catch (e) {} }\n  STUDIO.go();\n}'
},
{
  name: 'build stamp',
  from: "const BUILD = '2027-01-01.4';",
  to: "const BUILD = '2027-01-01.5';"
}
]);
