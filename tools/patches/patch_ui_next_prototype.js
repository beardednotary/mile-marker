// Prototype (Ray, 2026-12-23, "prototype the dashboard and choices"), ONLY with ?ui=next.
// Takes three ideas from the ChatGPT review and keeps the road-sign look everywhere else:
//   - the gauges become a car's instrument cluster: dark, amber backlit numbers, a thin bar,
//     and the change from the last choice shown under the gauge until the next one
//   - choices become paper rows with a coloured band (green safe, blue costs cash, yellow a
//     gamble, stripes closed) and what it costs on the right: $9, or "Nerve check"
//   - the scene's place goes small on top and the stop's name becomes the heading
const apply = require('./_apply.js');

const NOISE = (alpha, size = 140, freq = 0.8) =>
  `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='${size}' height='${size}'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='${freq}' numOctaves='3' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 ${alpha} 0'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>")`;

const CSS = `
/* ── ?ui=next prototype ───────────────────────────────────────────────────────────────── */
.choice-cost, .choice-tag, .stat-delta, #location-name .loc-sep-next { display: none; }

/* the instrument cluster */
html.ui-next #stats-panel { background: #22251f; background-image: ${NOISE(0.05)}, linear-gradient(180deg, #2b2e27 0%, #1c1e19 100%);
  border: 2px solid #0f110d; border-radius: 12px; padding: 10px 6px 9px; gap: 0;
  box-shadow: inset 0 1px 0 rgba(255,255,255,0.08), inset 0 0 0 1px rgba(255,255,255,0.03), 0 6px 14px -6px rgba(0,0,0,0.6); }
html.ui-next .stat-line { flex: 1; align-items: stretch; gap: 3px; padding: 0 8px; }
html.ui-next .stat-line + .stat-line { border-left: 1px solid rgba(255,255,255,0.07); }
html.ui-next .stat-name { order: 1; color: #9aa08f; font-size: 9px; letter-spacing: 0.12em; text-align: left; }
html.ui-next .stat-val { order: 2; position: static; width: auto; height: auto; justify-content: flex-start; font-size: 21px; line-height: 1.05;
  color: #f2ead8; font-variant-numeric: tabular-nums; text-shadow: 0 0 8px rgba(255,220,160,0.18); }
html.ui-next #stat-tank-val { color: #ffcf73; text-shadow: 0 0 10px rgba(255,190,80,0.35); }
html.ui-next .stat-bar { order: 3; width: 100%; height: 3px; border-radius: 2px; background: #3a3e35; overflow: hidden; }
html.ui-next .stat-fill { top: 0; height: 100% !important; width: var(--pct, 0%); background: #c9c3ae; transition: width 0.5s ease; }
html.ui-next #stat-tank-fill { background: #ffc15e; }
html.ui-next .stat-fill.low { background: #ff6b45; }
html.ui-next .stat-delta { display: block; order: 4; min-height: 13px; font-size: 10px; font-weight: 800; letter-spacing: 0.02em; color: #ffb48a; }
html.ui-next .stat-delta.up { color: #b9dc8c; }
html.ui-next .stat-line.changed .stat-val { animation: mm-flash 0.9s ease-out; }
@keyframes mm-flash { 0% { color: #fff; text-shadow: 0 0 14px rgba(255,230,180,0.9); } 100% { } }
html.ui-next .stat-kept .stat-val { font-size: 12px; letter-spacing: 0.06em; padding-top: 6px; }
html.ui-next .stat-kept.empty { opacity: 0.4; }
html.ui-next .stat-kept.empty .stat-bar { border: none; background: #3a3e35; }
html.ui-next .stat-kept .stat-bar { visibility: hidden; }
html.ui-next #effects-log { display: none !important; }

/* the scene's name as a heading */
html.ui-next #location-name { text-transform: none; letter-spacing: 0; }
html.ui-next #location-name .loc-place { display: block; font-size: 10px; font-weight: 800; letter-spacing: 0.12em; text-transform: uppercase; color: var(--muted); }
html.ui-next #location-name .loc-sep { display: none; }
html.ui-next #location-name .loc-stop { display: block; font-size: 27px; font-weight: 800; line-height: 1.05; letter-spacing: -0.01em; color: var(--text); margin-top: 3px; }
html.ui-next #scene-header .location-dot { display: none; }

/* choices: paper rows, a band for what kind of choice it is, the cost on the right */
html.ui-next .choice-btn { grid-template-columns: 6px 1fr auto; grid-template-areas: "pre text cost" "pre sub cost"; column-gap: 12px;
  background: #faf8f2; color: #1c1b18; border: 1px solid #d6cfbd; border-radius: 6px; padding: 11px 13px 11px 10px;
  box-shadow: 0 1px 0 rgba(0,0,0,0.06), 0 6px 14px -10px rgba(0,0,0,0.35); }
html.ui-next body[data-time="night"] .choice-btn, html.ui-next .choice-btn { }
html.ui-next .choice-btn::after { content: none; }
html.ui-next .choice-btn::before { display: block; content: ''; grid-area: pre; width: 6px; height: auto; align-self: stretch; margin: 0; border-radius: 3px; transform: none; background: #8b8a83; }
html.ui-next .choice-btn.safe::before { background: var(--green); }
html.ui-next .choice-btn.money::before { background: var(--blue); }
html.ui-next .choice-btn.risky::before { background: var(--yellow); box-shadow: inset 0 0 0 1px rgba(0,0,0,0.25); }
html.ui-next .choice-btn.locked::before { background: repeating-linear-gradient(135deg, var(--orange) 0 6px, #fff 6px 12px); }
html.ui-next .choice-btn.locked { opacity: 0.8; }
html.ui-next .choice-text { font-size: 16px; }
html.ui-next .choice-sub { font-size: 12px; opacity: 0.75; font-weight: 400; }
html.ui-next .choice-btn.risky .choice-sub { font-weight: 400; }
html.ui-next .choice-cost { display: block; grid-area: cost; align-self: center; font-size: 22px; font-weight: 800; font-variant-numeric: tabular-nums; color: #1c1b18; }
html.ui-next .choice-btn.locked .choice-cost { color: #8b8a83; text-decoration: line-through; text-decoration-thickness: 2px; }
html.ui-next .choice-tag { display: block; grid-area: cost; align-self: center; font-size: 10px; font-weight: 800; letter-spacing: 0.06em; text-transform: uppercase;
  background: #f7e3a0; color: #3d3005; padding: 5px 7px 4px; border-radius: 3px; white-space: nowrap; }
html.ui-next body[data-time="night"] .choice-btn { background: #ece7da; border-color: #8e8775; }
`;

const BOOT = `
// ?ui=next: the dashboard and choices prototype (CSS under html.ui-next). Off unless asked for.
(function uiNext() {
  if (typeof location === 'undefined' || typeof document === 'undefined' || !/[?&]ui=next\\b/.test(location.search || '')) return;
  document.documentElement.classList.add('ui-next');
})();`;

apply('mile-marker-v2.html', [
  { name: 'ui-next CSS', from: `html.look-worn .rs-led { position: relative;`, to: `${CSS}
html.look-worn .rs-led { position: relative;` },
  { name: 'ui-next switch', from: `// The weathered look (CSS under html.look-worn).`, to: `${BOOT.trim()}
// The weathered look (CSS under html.look-worn).` },

  { name: 'gauges know their percentage',
    from: `    fill.style.height = pct + '%';`,
    to: `    fill.style.height = pct + '%';
    fill.style.setProperty('--pct', pct + '%');` },
  { name: 'gauges show the last change',
    from: `  const signed = n => (n > 0 ? '+' : '−') + Math.abs(n);`,
    to: `  const signed = n => (n > 0 ? '+' : '−') + Math.abs(n);
  // Under each gauge: what the last choice did to it, until the next one. (Shown with ?ui=next.)
  ['tank', 'wallet', 'nerve', 'gut'].forEach(k => {
    const line = document.getElementById('stat-' + k + '-val'); if (!line || !line.parentNode) return;
    const host = line.parentNode;
    let d = host.querySelector('.stat-delta'); if (!d) { d = document.createElement('span'); d.className = 'stat-delta'; host.appendChild(d); }
    const n = net[k];
    d.textContent = n ? (k === 'wallet' ? (n > 0 ? '+' : '−') + '$' + Math.abs(n) : signed(n) + (k === 'tank' ? ' pts' : '')) : '';
    d.className = 'stat-delta' + (n > 0 ? ' up' : '');
    if (n && host.classList) { host.classList.remove('changed'); void host.offsetWidth; host.classList.add('changed'); }
  });` },

  { name: 'the place and the stop, separately',
    from: `  document.getElementById('location-name').textContent = node.location;`,
    to: `  {
    const locEl = document.getElementById('location-name'), loc = node.location || '';
    const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;');
    const parts = loc.split(' — ');
    // Same text as before; ?ui=next styles the two halves as a kicker and a heading.
    locEl.innerHTML = parts.length > 1
      ? '<span class="loc-place">' + esc(parts[0]) + '</span><span class="loc-sep"> — </span><span class="loc-stop">' + esc(parts.slice(1).join(' — ')) + '</span>'
      : '<span class="loc-stop loc-only">' + esc(loc) + '</span>';
  }` },

  { name: 'choices carry their cost',
    from: `    btn.innerHTML = \`<span class="choice-text">\${choiceText}</span><span class="choice-sub \${locked ? 'lock-reason' : ''}">\${lockText}</span>\`;`,
    to: `    // What it costs, for the right-hand column (?ui=next): cash, a pump's price, or the check.
    const d0 = choice.deltas || {}, ds = (choice.success && choice.success.deltas) || {};
    let cost = '';
    if (choice.pump) { try { const fp = fuelPrice(state, choice.pump); if (fp.points > 0) cost = '$' + fp.cost; } catch (e) {} }
    else if ((d0.wallet || 0) < 0) cost = '$' + Math.abs(d0.wallet);
    else if (choice.requires && choice.requires.walletMin) cost = '$' + choice.requires.walletMin;
    else if (!choice.check && (ds.wallet || 0) < 0) cost = '$' + Math.abs(ds.wallet);
    const tag = choice.check ? (choice.check.stat.charAt(0).toUpperCase() + choice.check.stat.slice(1)) + ' check' : '';
    btn.innerHTML = \`<span class="choice-text">\${choiceText}</span><span class="choice-sub \${locked ? 'lock-reason' : ''}">\${lockText}</span>\` +
      (tag ? \`<span class="choice-tag">\${tag}</span>\` : cost ? \`<span class="choice-cost">\${cost}</span>\` : '');` }
]);
