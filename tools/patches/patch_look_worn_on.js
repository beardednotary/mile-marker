// Ray, 2026-12-23: "yes, switch it on". The weathered look is now the game's look.
// ?look=plain turns it off, for comparing.
const apply = require('./_apply.js');
apply('mile-marker-v2.html', [
  { name: 'worn is the default',
    from: `  if (typeof location === 'undefined' || typeof document === 'undefined' || !/[?&]look=worn\\b/.test(location.search || '')) return;`,
    to: `  if (typeof location === 'undefined' || typeof document === 'undefined' || typeof document.addEventListener !== 'function' || /[?&]look=plain\\b/.test(location.search || '')) return;` },
  { name: 'comment', from: `// ?look=worn: the weathering prototype (see the CSS block of the same name). Off unless asked for.`,
    to: `// The weathered look (CSS under html.look-worn). On by default since 2026-12-23; ?look=plain turns it off.` },
  { name: 'build stamp', from: `const BUILD = '2026-12-23.1';`, to: `const BUILD = '2026-12-23.2';` }
]);
