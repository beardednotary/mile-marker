// The safe-area probe did its job (the fixed shell sits below the notch on Ray's iPhone), and the
// store build should not show " · top N" next to the build number. Reverses patch_inset_probe.js.
const apply = require('./_apply.js');
apply('mile-marker-v2.html', [
  { name: 'stop measuring the top inset',
    from: `function safeTop() {
  try {
    const p = document.createElement('div');
    p.style.cssText = 'position:absolute;visibility:hidden;padding-top:env(safe-area-inset-top, 0px)';
    document.body.appendChild(p);
    const v = parseFloat(getComputedStyle(p).paddingTop) || 0;
    p.remove();
    return Math.round(v);
  } catch (e) { return -1; }
}
function routeState(id) {`,
    to: `function routeState(id) {` },
  { name: 'footer shows the build only',
    from: `      <span>build \${BUILD}\${document.documentElement.classList.contains('app') ? ' · top ' + safeTop() : ''}</span>`,
    to: `      <span>build \${BUILD}</span>` },
  { name: 'build stamp', from: `const BUILD = '2026-11-28.4';`, to: `const BUILD = '2026-11-29.1';` }
]);
