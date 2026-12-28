// Ray, 2026-12-27: the fold is the default. ?flow=old turns it off. The node harness has no
// location, so verify/legs/smoke keep walking every screen; tools/fold_compare.js covers the fold.
const apply = require('./_apply.js');
apply('mile-marker-v2.html', [
  { name: 'fold is the default',
    from: `// ?flow=fold: a screen with one way out is not a screen of its own (see loadNode).
const FLOW_FOLD = (typeof globalThis !== 'undefined' && globalThis.__FLOW_FOLD === true) ||
  (typeof location !== 'undefined' && /[?&]flow=fold\\b/.test((location && location.search) || ''));`,
    to: `// A screen with one way out is not a screen of its own (see loadNode). On by default since
// 2026-12-27; ?flow=old turns it off. Off in the node harness, which has no location.
const FLOW_FOLD = (typeof globalThis !== 'undefined' && globalThis.__FLOW_FOLD === true) ||
  (typeof location !== 'undefined' && !!location && !/[?&]flow=old\\b/.test(location.search || ''));` },
  { name: 'build stamp', from: `const BUILD = '2026-12-27.2';`, to: `const BUILD = '2026-12-27.3';` }
]);
