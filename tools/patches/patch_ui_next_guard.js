// The headless checks' stand-in DOM has no style.setProperty / classList; the gauge additions
// must not throw there (or anywhere else they are missing).
const apply = require('./_apply.js');
apply('mile-marker-v2.html', [
  { name: 'pct only where supported',
    from: `    fill.style.setProperty('--pct', pct + '%');`,
    to: `    if (fill.style && typeof fill.style.setProperty === 'function') fill.style.setProperty('--pct', pct + '%');` },
  { name: 'deltas never throw',
    from: `  ['tank', 'wallet', 'nerve', 'gut'].forEach(k => {
    const line = document.getElementById('stat-' + k + '-val'); if (!line || !line.parentNode) return;`,
    to: `  ['tank', 'wallet', 'nerve', 'gut'].forEach(k => { try {
    const line = document.getElementById('stat-' + k + '-val'); if (!line || !line.parentNode || !line.parentNode.querySelector) return;` },
  { name: 'close the try',
    from: `    if (n && host.classList) { host.classList.remove('changed'); void host.offsetWidth; host.classList.add('changed'); }
  });`,
    to: `    if (n && host.classList) { host.classList.remove('changed'); void host.offsetWidth; host.classList.add('changed'); }
  } catch (e) {} });` }
]);
