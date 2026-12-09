// Ray, 2026-12-09: the iPhone app is approved, $2.99 for all four roads. The web game on
// dahvio.com was the free beta with every road open, which would undercut the app. Now, in a
// browser (no native bridge), the game is a demo: Route 1 to mile 300, then the App Store.
//   - SHOP.web(): no bridge. beta() is now only a native build with no store key (a test build).
//   - On the web nothing is owned, nothing is bought here; "buy" opens the App Store page.
//   - The Route 1 paywall, the Route 2/3 cards, the unlock row and the footer point there.
//   - A web save on a road you can't drive here, or past Kingman, is not offered to resume.
const apply = require('./_apply.js');
apply('mile-marker-v2.html', [
  { name: 'app store link and web mode',
    from: `const PRODUCTS = { all: 'com.dahvio.milemarker.allroutes' };`,
    to: `const PRODUCTS = { all: 'com.dahvio.milemarker.allroutes' };
const APP_STORE_URL = 'https://apps.apple.com/app/id6838958997';
function openAppStore() { try { window.open(APP_STORE_URL, '_blank', 'noopener'); } catch (e) { location.href = APP_STORE_URL; } }` },
  { name: 'beta is a keyless test build only; the web is the demo',
    from: `  beta() { const n = nativeBridge(); return !n || n.store === false; },`,
    to: `  web() { return !nativeBridge(); },
  beta() { const n = nativeBridge(); return !!n && n.store === false; },` },
  { name: 'refresh: nothing to ask on the web',
    from: `  async refresh() {
    if (this.beta()) return;`,
    to: `  async refresh() {
    if (this.beta() || this.web()) return;` },
  { name: 'buy: the web sends you to the App Store',
    from: `    if (this.beta()) return true;                        // the beta: nothing to pay, nothing stored`,
    to: `    if (this.beta()) return true;                        // the beta: nothing to pay, nothing stored
    if (this.web()) { openAppStore(); return false; }    // the web demo: buying happens in the app` },
  { name: 'restore: nothing to restore on the web',
    from: `  async restore() {
    if (this.beta()) return 0;`,
    to: `  async restore() {
    if (this.beta() || this.web()) return 0;` },

  { name: 'paywall on the web',
    from: `      <div class="paywall-body">You've driven \${state.currentMile + (state.extra || 0)} miles.<br>The rest of the way to Albuquerque, and the other three roads, come with one purchase.</div>
      <div class="paywall-details">Pay once. No subscription, no ads.</div>
      <button class="paywall-btn" id="pw-one" onclick="buyAtPaywall('all', '\${nextNode}')">`,
    to: `      \${SHOP.web() ? \`<div class="paywall-body">You've driven \${state.currentMile + (state.extra || 0)} miles.<br>The rest of the way to Albuquerque, and the other three roads, are in the iPhone app.</div>
      <div class="paywall-details">One purchase opens all four roads. No subscription, no ads.</div>
      <a class="paywall-btn" id="pw-one" href="\${APP_STORE_URL}" target="_blank" rel="noopener" style="text-decoration:none;display:inline-block">
        Get Mile Marker on the App Store
        <span class="paywall-btn-sub">iPhone only for now.</span>
      </a>
      <button class="paywall-skip" onclick="location.reload()">Back to the roads</button>
    </div>\` : \`<div class="paywall-body">You've driven \${state.currentMile + (state.extra || 0)} miles.<br>The rest of the way to Albuquerque, and the other three roads, come with one purchase.</div>
      <div class="paywall-details">Pay once. No subscription, no ads.</div>
      <button class="paywall-btn" id="pw-one" onclick="buyAtPaywall('all', '\${nextNode}')">` },
  { name: 'paywall: close the web branch',
    from: `      <button class="paywall-skip" onclick="location.reload()">Back to the roads</button>
      <div class="rt-note" id="pw-note"></div>
    </div>
  \`;`,
    to: `      <button class="paywall-skip" onclick="location.reload()">Back to the roads</button>
      <div class="rt-note" id="pw-note"></div>
    </div>\`}
  \`;` },

  { name: 'road cards say App Store on the web',
    from: `  return { kind: 'buy', text: 'Unlock' };`,
    to: `  return { kind: 'buy', text: SHOP.web() ? 'App Store' : 'Unlock' };` },
  { name: 'unlock row on the web',
    from: `    ? \`<button class="rt-card bundle" id="rt-all" onclick="buyRoad('all')"><b>Unlock all four roads</b><span>\${SHOP.price()}</span></button>\` : '';`,
    to: `    ? (SHOP.web()
      ? \`<a class="rt-card bundle" id="rt-all" href="\${APP_STORE_URL}" target="_blank" rel="noopener" style="text-decoration:none"><b>All four roads are in the iPhone app</b><span>App Store</span></a>\`
      : \`<button class="rt-card bundle" id="rt-all" onclick="buyRoad('all')"><b>Unlock all four roads</b><span>\${SHOP.price()}</span></button>\`) : '';` },
  { name: 'footer on the web',
    from: `      \${SHOP.beta() ? '<span>Beta: everything is free while we test</span>' : '<button onclick="restoreRoads()">Restore purchases</button>'}`,
    to: `      \${SHOP.web() ? \`<a href="\${APP_STORE_URL}" target="_blank" rel="noopener">Mile Marker on the App Store</a>\` : SHOP.beta() ? '<span>Beta: everything is free while we test</span>' : '<button onclick="restoreRoads()">Restore purchases</button>'}` },
  { name: 'buying a road on the web opens the App Store without a note',
    from: `  const ok = await SHOP.buy();
  if (ok && key !== 'all') { showTravellers(key); return; }`,
    to: `  if (SHOP.web()) { if (card) card.classList.remove('busy'); openAppStore(); return; }
  const ok = await SHOP.buy();
  if (ok && key !== 'all') { showTravellers(key); return; }` },
  { name: 'no resuming a road you cannot drive here',
    from: `  const s = loadSave(), slot = document.getElementById('rt-resume') || document.getElementById('resume-slot');
  if (!s || !slot) return;`,
    to: `  const s = loadSave(), slot = document.getElementById('rt-resume') || document.getElementById('resume-slot');
  if (!s || !slot) return;
  // A save from the old free web beta: a paid road, or Route 1 past Kingman. Not resumable here.
  if (s.route && s.route !== 'southwest' && !SHOP.owns(s.route)) return;
  if ((s.route || 'southwest') === 'southwest' && s.paid && !SHOP.owns('southwest')) return;` },
  { name: 'build stamp', from: `const BUILD = '2026-11-29.3';`, to: `const BUILD = '2026-12-09.1';` }
]);
