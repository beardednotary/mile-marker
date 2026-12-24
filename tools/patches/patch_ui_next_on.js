// Ray, 2026-12-23: the dashboard and choices prototype ships in 1.0.2. ?ui=old turns it off.
const apply = require('./_apply.js');
apply('mile-marker-v2.html', [
  { name: 'ui-next is the default',
    from: `  if (typeof location === 'undefined' || typeof document === 'undefined' || !/[?&]ui=next\\b/.test(location.search || '')) return;`,
    to: `  if (typeof location === 'undefined' || typeof document === 'undefined' || !document.documentElement || /[?&]ui=old\\b/.test(location.search || '')) return;` },
  { name: 'comment', from: `// ?ui=next: the dashboard and choices prototype (CSS under html.ui-next). Off unless asked for.`,
    to: `// The instrument-cluster dashboard and paper choice rows (CSS under html.ui-next). On by default since 1.0.2; ?ui=old turns it off.` },
  { name: 'build stamp', from: `const BUILD = '2026-12-23.2';`, to: `const BUILD = '2026-12-23.3';` }
]);
