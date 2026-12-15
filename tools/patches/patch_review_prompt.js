// 1.0.1 (Ray, 2026-12-14): ask for a rating after someone buys, and a review link in the app.
//   - After a purchase goes through (at the Route 1 paywall or from the roads screen), wait a
//     moment so the road is back on screen, then ask the OS for its rating sheet. Once per
//     install; iOS also caps it at three a year and may show nothing.
//   - The roads screen footer gets "Rate Mile Marker", which opens the store's review page.
//     Only in the app (the game has no settings screen; the footer is where Restore and
//     Privacy already live).
const apply = require('./_apply.js');
apply('mile-marker-v2.html', [
  { name: 'remember that we asked',
    from: `const STORE_KEYS = ['mm_save', 'mm_record', 'mm_memory', 'mm_keepsakes', 'mm_last_car', 'mm_owned'];`,
    to: `const STORE_KEYS = ['mm_save', 'mm_record', 'mm_memory', 'mm_keepsakes', 'mm_last_car', 'mm_owned', 'mm_review_asked'];` },
  { name: 'askForReview and rateApp',
    from: `function openAppStore() {`,
    to: `// After a purchase: the OS rating sheet, once per install, a few seconds after the road is back.
function askForReview() {
  const n = nativeBridge();
  if (!n || !n.review || store.get('mm_review_asked')) return;
  store.set('mm_review_asked', true);
  setTimeout(() => { try { n.review(); } catch (e) {} }, 2500);
}
function rateApp() { const n = nativeBridge(); if (n && n.rate) { try { n.rate(); } catch (e) {} } }
function openAppStore() {` },
  { name: 'ask after buying at the paywall',
    from: `  const ok = await SHOP.buy(key);
  if (ok) { unlockGame(nextNode); return; }`,
    to: `  const ok = await SHOP.buy(key);
  if (ok) { unlockGame(nextNode); askForReview(); return; }` },
  { name: 'ask after buying on the roads screen',
    from: `  const ok = await SHOP.buy();
  if (ok && key !== 'all') { showTravellers(key); return; }`,
    to: `  const ok = await SHOP.buy();
  if (ok) askForReview();
  if (ok && key !== 'all') { showTravellers(key); return; }` },
  { name: 'rate link in the app footer',
    from: `      \${SHOP.web() ? \`<a href="\${APP_STORE_URL}" target="_blank" rel="noopener">Mile Marker on the App Store</a>\` : SHOP.beta() ? '<span>Beta: everything is free while we test</span>' : '<button onclick="restoreRoads()">Restore purchases</button>'}`,
    to: `      \${SHOP.web() ? \`<a href="\${APP_STORE_URL}" target="_blank" rel="noopener">Mile Marker on the App Store</a>\` : SHOP.beta() ? '<span>Beta: everything is free while we test</span>' : '<button onclick="restoreRoads()">Restore purchases</button>'}
      \${(nativeBridge() && nativeBridge().rate) ? '<button onclick="rateApp()">Rate Mile Marker</button>' : ''}` },
  { name: 'build stamp', from: `const BUILD = '2026-12-09.1';`, to: `const BUILD = '2026-12-14.1';` }
]);
